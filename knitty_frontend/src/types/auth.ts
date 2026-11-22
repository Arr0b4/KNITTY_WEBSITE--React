import type { User } from "./user";

/**
 * Frontend form shape (UI)
 */
export interface LoginFormData {
	email: string;
	password: string;
}





export type LoginRequest = LoginFormData;

/**
 * Frontend form shape (UI)
 */
export interface RegisterFormData {
	first_name: string;
	last_name: string;
	phone_number: string;
	email: string;
	password: string;
}





export type RegisterRequest = RegisterFormData;





export interface ResponseData {
	access: string;
	refresh: string;
	user: User;
}





export interface AuthState {
	token: string | null; // access token
	user: User | null;
	isLoggedIn: boolean;
}
