import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { findUser, insertUser, type UserRecord } from './db';

const COOKIE='campuspilot_session';
function secret():Uint8Array{const value=process.env.JWT_SECRET|| (process.env.NODE_ENV==='production'?'': 'local-development-secret-change-me-32chars');if(value.length<32)throw new Error('Set JWT_SECRET to a random secret of at least 32 characters.');return new TextEncoder().encode(value)}
async function issue(user:UserRecord):Promise<void>{const token=await new SignJWT({email:user.email,name:user.name}).setProtectedHeader({alg:'HS256'}).setSubject(user.id).setIssuedAt().setExpirationTime('7d').sign(secret());(await cookies()).set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:60*60*24*7})}
export async function getCurrentUser():Promise<{id:string;email:string;name:string}|null>{try{const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;const {payload}=await jwtVerify(token,secret());if(!payload.sub)return null;return{id:payload.sub,email:String(payload.email||''),name:String(payload.name||'Student')}}catch{return null}}
export async function login(email:string,password:string):Promise<void>{const user=findUser(email.trim());if(!user||!await bcrypt.compare(password,user.password_hash))throw new Error('Invalid email or password.');await issue(user)}
export async function register(email:string,password:string):Promise<void>{const clean=email.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean))throw new Error('Enter a valid email address.');if(password.length<8)throw new Error('Password must be at least 8 characters.');if(findUser(clean))throw new Error('An account with this email already exists.');const name=clean.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());const user={id:crypto.randomUUID(),email:clean,name,password_hash:await bcrypt.hash(password,12)};insertUser({id:user.id,email:user.email,name:user.name,passwordHash:user.password_hash});await issue(user)}
export async function createDemoUser():Promise<void>{const email='demo@campuspilot.ai';let user=findUser(email);if(!user){const record={id:crypto.randomUUID(),email,name:'Alex Morgan',password_hash:await bcrypt.hash(crypto.randomUUID(),10)};insertUser({id:record.id,email,name:record.name,passwordHash:record.password_hash});user=record}await issue(user)}
export async function clearSession():Promise<void>{(await cookies()).delete(COOKIE)}
