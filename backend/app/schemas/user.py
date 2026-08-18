from pydantic import BaseModel
class UserBase(BaseModel):
    full_name: str
    email: str
class UserCreate(UserBase):
    password: str
class UserResponse(UserBase):
    id: int
    class Config:
        from_attributes = True