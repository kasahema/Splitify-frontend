import api from "./api";

export interface RegisterData {
  name: string;
  phoneNumber: string,
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}


export const registerUser = async (data: RegisterData) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const loginUser = async (data: LoginData) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export const forgotPassword = async (email:string) =>{
  const response = await api.post("auth/forgot-password", {
    email,
  });
  return response.data;
}

export const resetPassword = async (token: string, newPassword: string) => {

  const response = await api.post("auth/reset-password",{
    token,
    newPassword,
  });

  return response.data;
}

export const getProfile = async () =>{

  const response = await api.get("auth/me");

  return response.data;
}

export const updateProfile = async (data: {
  name?: string;
  phoneNumber?: string;
  defaultCurrency?: string;
}) => {
  const response = await api.patch("/auth/me", data);
  return response.data;
};

export const deleteAccount = async (

) =>{
  const response = await api.delete("/auth/me");
  return response.data;
}
