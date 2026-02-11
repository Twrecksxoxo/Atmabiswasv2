'use client';

import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'

import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import CustomInput from './CustomInput';
import { authFormSchema } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getLoggedInUser, signIn, signUp } from '@/lib/actions/user.actions';
import PlaidLink from './PlaidLink';

const AuthForm = ({ type }: { type: string }) => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formSchema = authFormSchema(type);

    // 1. Define your form.
    const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        email: "",
        password: ''
      },
    })
   
    // 2. Define a submit handler.
    const onSubmit = async (data: z.infer<typeof formSchema>) => {
      setIsLoading(true);
      setError(null);

      try {
        if(type === 'sign-up') {
          const userData = {
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email,
            password: data.password
          }

          const newUser = await signUp(userData as any);

          if (!newUser) {
            setError('Failed to create account. Please try again.');
            return;
          }

          // Redirect to home after successful sign-up
          router.push('/');
        }

        if(type === 'sign-in') {
          const response = await signIn({
            email: data.email,
            password: data.password,
          })

          if(response) {
            router.push('/')
          } else {
            setError('Invalid email or password. Please try again.');
          }
        }
      } catch (error: any) {
        console.log(error);
        if (error?.message?.includes('Invalid credentials') || error?.code === 401) {
          setError('Invalid email or password.');
        } else if (error?.message?.includes('already exists') || error?.code === 409) {
          setError('An account with this email already exists.');
        } else if (error?.message?.includes('network') || error?.code === 'NETWORK_ERROR') {
          setError('Network error. Please check your connection.');
        } else {
          setError(type === 'sign-in' 
            ? 'Sign in failed. Please try again.' 
            : 'Sign up failed. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    }

  return (
    <section className="auth-form">
      <header className='flex flex-col gap-5 md:gap-6 items-center text-center'>
          <Link href="/" className="cursor-pointer flex flex-col items-center gap-3 group">
            <div className="logo-glow">
              <Image 
                src="/icons/logo.svg"
                width={56}
                height={56}
                alt="Atmabiswas logo"
                className="transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <h1 className="brand-title">Atmabiswas</h1>
            <p className="brand-tagline">Microfinance Solutions</p>
          </Link>

          <div className="flex flex-col gap-1 md:gap-2 mt-2">
            <h2 className="text-20 lg:text-24 font-semibold text-gray-900">
              {user 
                ? 'Link Account'
                : type === 'sign-in'
                  ? 'Welcome Back'
                  : 'Create Account'
              }
            </h2>
            <p className="text-14 font-normal text-gray-500">
              {user 
                ? 'Link your account to get started'
                : type === 'sign-in'
                  ? 'Enter your credentials to access your account'
                  : 'Fill in your details to get started'
              }
            </p>
          </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div className="auth-error">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="text-14">{error}</p>
        </div>
      )}

      {user ? (
        <div className="flex flex-col gap-4">
          <PlaidLink user={user} variant="primary" />
        </div>
      ): (
        <>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {type === 'sign-up' && (
                <div className="flex gap-4">
                  <CustomInput control={form.control} name='firstName' label="First Name" placeholder='Enter your first name' />
                  <CustomInput control={form.control} name='lastName' label="Last Name" placeholder='Enter your last name' />
                </div>
              )}

              <CustomInput control={form.control} name='email' label="Email" placeholder='Enter your email' />

              <CustomInput control={form.control} name='password' label="Password" placeholder='Enter your password' />

              <div className="flex flex-col gap-4">
                <Button type="submit" disabled={isLoading} className="form-btn">
                  {isLoading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" /> &nbsp;
                      Loading...
                    </>
                  ) : type === 'sign-in' 
                    ? 'Sign In' : 'Sign Up'}
                </Button>
              </div>
            </form>
          </Form>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative bg-white px-4">
              <span className="text-12 text-gray-400">or</span>
            </div>
          </div>

          <footer className="flex justify-center gap-1">
            <p className="text-14 font-normal text-gray-500">
              {type === 'sign-in'
              ? "Don't have an account?"
              : "Already have an account?"}
            </p>
            <Link href={type === 'sign-in' ? '/sign-up' : '/sign-in'} className="form-link">
              {type === 'sign-in' ? 'Sign up' : 'Sign in'}
            </Link>
          </footer>
        </>
      )}
    </section>
  )
}

export default AuthForm