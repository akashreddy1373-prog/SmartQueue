
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class RegisterRequest(BaseModel):

    full_name: str = Field(
        min_length=2,
        max_length=120
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )


class UserResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    role: str


class LoginResponse(BaseModel):

    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ServiceCreate(BaseModel):

    name: str = Field(min_length=2, max_length=120)

    description: str | None = Field(
        default=None,
        max_length=500
    )

    average_duration_minutes: float = Field(
        default=5,
        gt=0,
        le=240
    )


class ServiceResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    average_duration_minutes: float
    is_active: bool


class CounterCreate(BaseModel):

    name: str = Field(min_length=1, max_length=80)
    service_id: int = Field(gt=0)


class CounterResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    service_id: int
    assigned_staff_id: int | None
    is_paused: bool
    is_active: bool


class StaffCreate(RegisterRequest):
    pass


class JoinQueueRequest(BaseModel):

    service_id: int = Field(gt=0)


class DelayRequest(BaseModel):

    minutes: int = Field(ge=0, le=240)


class QueueTokenResponse(BaseModel):

    token_id: int
    token_number: str
    service_id: int
    status: str
    position: int
    estimated_wait_minutes: int | None
    created_at: datetime


class MessageResponse(BaseModel):

    message: str
