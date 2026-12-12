
from datetime import datetime, date, timezone

from sqlalchemy import (
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    Date,
    ForeignKey,
    UniqueConstraint,
    CheckConstraint,
    Index
)

from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utc_now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


# =========================
# USER TABLE
# =========================

class User(Base):

    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            "role IN ('CUSTOMER', 'STAFF', 'ADMIN')"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    full_name: Mapped[str] = mapped_column(
        String(120)
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True
    )

    password_hash: Mapped[str] = mapped_column(
        String(255)
    )

    role: Mapped[str] = mapped_column(
        String(20),
        default="CUSTOMER"
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=utc_now
    )

    tokens: Mapped[list["Token"]] = relationship(
        back_populates="customer"
    )


# =========================
# SERVICE TABLE
# =========================

class Service(Base):

    __tablename__ = "services"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    name: Mapped[str] = mapped_column(
        String(120),
        unique=True
    )

    description: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    average_duration_minutes: Mapped[float] = mapped_column(
        Float,
        default=5.0
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    counters: Mapped[list["Counter"]] = relationship(
        back_populates="service"
    )

    tokens: Mapped[list["Token"]] = relationship(
        back_populates="service"
    )


# =========================
# COUNTER TABLE
# =========================

class Counter(Base):

    __tablename__ = "counters"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    name: Mapped[str] = mapped_column(
        String(80)
    )

    service_id: Mapped[int] = mapped_column(
        ForeignKey("services.id"),
        index=True
    )

    assigned_staff_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id"),
        nullable=True
    )

    is_paused: Mapped[bool] = mapped_column(
        Boolean,
        default=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    service: Mapped["Service"] = relationship(
        back_populates="counters"
    )

    tokens: Mapped[list["Token"]] = relationship(
        back_populates="counter"
    )


# =========================
# TOKEN TABLE
# =========================

class Token(Base):

    __tablename__ = "tokens"

    __table_args__ = (

        UniqueConstraint(
            "service_id",
            "token_date",
            "token_number",
            name="unique_daily_token"
        ),

        CheckConstraint(
            "status IN ('WAITING', 'CALLED', "
            "'SERVING', 'COMPLETED', "
            "'CANCELLED', 'SKIPPED')"
        ),

        Index(
            "queue_lookup",
            "service_id",
            "token_date",
            "status"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    token_number: Mapped[str] = mapped_column(
        String(20)
    )

    token_date: Mapped[date] = mapped_column(
        Date,
        default=date.today
    )

    customer_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True
    )

    service_id: Mapped[int] = mapped_column(
        ForeignKey("services.id"),
        index=True
    )

    counter_id: Mapped[int | None] = mapped_column(
        ForeignKey("counters.id"),
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="WAITING"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=utc_now
    )

    called_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    reported_delay_minutes: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    initial_estimated_wait: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    customer: Mapped["User"] = relationship(
        back_populates="tokens"
    )

    service: Mapped["Service"] = relationship(
        back_populates="tokens"
    )

    counter: Mapped["Counter | None"] = relationship(
        back_populates="tokens"
    )
