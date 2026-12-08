from pydantic import BaseModel, EmailStr, Field


class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class RegistrationPayload(Credentials):
    full_name: str = Field(min_length=2, max_length=200)
    college: str | None = Field(default=None, max_length=200)
    course: str | None = Field(default=None, max_length=200)
    year_of_study: str | None = Field(default=None, max_length=50)


class ProfileUpdate(BaseModel):
    full_name: str = Field(min_length=2, max_length=200)
    college: str | None = Field(default=None, max_length=200)
    course: str | None = Field(default=None, max_length=200)
    year_of_study: str | None = Field(default=None, max_length=50)


class UserResponse(BaseModel):
    id: int
    email: EmailStr
    full_name: str | None = None
    college: str | None = None
    course: str | None = None
    year_of_study: str | None = None


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
