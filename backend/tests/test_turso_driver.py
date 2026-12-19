"""Tests for libsql_http.py against an in-process fake Turso server."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import libsql_http  # noqa: E402
from mock_turso import MockTurso  # noqa: E402
from sqlalchemy import Column, DateTime, Integer, LargeBinary, String, create_engine, select  # noqa: E402
from sqlalchemy.exc import IntegrityError, OperationalError  # noqa: E402
from sqlalchemy.orm import Session, declarative_base  # noqa: E402
import datetime  # noqa: E402

Base = declarative_base()


class Thing(Base):
    __tablename__ = "things"
    id = Column(Integer, primary_key=True)
    name = Column(String(20), unique=True, nullable=False)
    score = Column(Integer)
    blob = Column(LargeBinary)
    created = Column(DateTime)


class DriverTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mock = MockTurso("tok")
        cls.port = cls.mock.start()

    @classmethod
    def tearDownClass(cls):
        cls.mock.stop()

    def engine(self, token="tok"):
        return create_engine(f"sqlite+libsqlhttp://127.0.0.1:{self.port}/?scheme=http",
                             connect_args={"auth_token": token})

    def setUp(self):
        self.e = self.engine()
        Base.metadata.drop_all(self.e)
        Base.metadata.create_all(self.e)

    def test_roundtrip_types(self):
        when = datetime.datetime(2026, 12, 20, 1, 2, 3)
        with Session(self.e) as s:
            s.add(Thing(name="a", score=7, blob=b"\x00\xffbin", created=when))
            s.commit()
        with Session(self.e) as s:
            t = s.execute(select(Thing)).scalar_one()
            self.assertEqual((t.id, t.name, t.score, t.blob, t.created), (1, "a", 7, b"\x00\xffbin", when))

    def test_rollback_discards_and_commit_persists(self):
        with Session(self.e) as s:
            s.add(Thing(name="x"))
            s.flush()
            s.rollback()
        with Session(self.e) as s:
            self.assertEqual(s.query(Thing).count(), 0)
            s.add(Thing(name="y"))
            s.commit()
        with Session(self.engine()) as s:  # a brand-new connection sees it
            self.assertEqual(s.query(Thing).count(), 1)

    def test_unique_violation_maps_to_integrity_error(self):
        with Session(self.e) as s:
            s.add(Thing(name="dup"))
            s.commit()
            s.add(Thing(name="dup"))
            with self.assertRaises(IntegrityError):
                s.commit()
            s.rollback()
            self.assertEqual(s.query(Thing).count(), 1)

    def test_update_delete_and_rowcount(self):
        with Session(self.e) as s:
            s.add_all([Thing(name="a", score=1), Thing(name="b", score=1)])
            s.commit()
            self.assertEqual(s.query(Thing).filter_by(score=1).update({"score": 2}), 2)
            s.commit()
            self.assertEqual(s.query(Thing).filter_by(score=2).delete(), 2)
            s.commit()

    def test_wrong_token_is_a_clear_error(self):
        with self.assertRaises(OperationalError) as ctx:
            with self.engine("nope").connect() as c:
                c.exec_driver_sql("select 1")
        self.assertIn("auth token", str(ctx.exception))

    def test_unreachable_host_fails_fast_with_operational_error(self):
        e = create_engine("sqlite+libsqlhttp://127.0.0.1:1/?scheme=http", connect_args={"auth_token": "t", "timeout": 2})
        with self.assertRaises(OperationalError):
            e.connect().exec_driver_sql("select 1")

    def test_selects_do_not_leave_streams_open(self):
        self.mock.streams.clear()
        with Session(self.e) as s:
            s.query(Thing).all()
        self.assertEqual(self.mock.streams, {})


if __name__ == "__main__":
    unittest.main()
