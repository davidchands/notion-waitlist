'use client'
import {useState} from 'react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Eye, EyeOff } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from '@/components/ui/spinner'
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from '@/lib/supabase/client'
import { getSiteUrl } from '@/lib/siteUrl'
import { getErrorMessage } from '@/lib/errors'
import { useRouter } from 'next/navigation'

const SignupPage = () => {
    const [password, setPassword] = useState("")
    const [email, setEmail] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const supabase = createClient();
    const router = useRouter()
    

    async function handleAuth(event){
      event.preventDefault();

      try{
        if (loading) return
        setError("")
        setMessage("")
        setLoading(true)

        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/workspace/connect`,
          },
        })

        if (signUpError) throw signUpError
        setMessage('Check your email for the confirmation link!')
        setEmail("")
        setPassword("")
      } catch (err) {
        setError(getErrorMessage(err, "Signup failed. Please try again."))
      } finally {
        setLoading(false)
      }
    }

    async function handleGoogleAuth(){
      try {
        if (loading) return
        setError("")
        setMessage("")
        setLoading(true)

        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${getSiteUrl()}/auth/callback?next=/workspace/connect`,
          },
        })

        if (oauthError) throw oauthError
      } catch (err) {
        setError(getErrorMessage(err, "Google sign-in failed. Please try again."))
      } finally {
        setLoading(false)
      }
    }
  return (
    <div className='bg-gray-100 relative w-full min-h-screen px-5 flex items-center justify-center'>
    <Card className="w-full max-w-md shadow-2xl shadow-primary">
      {message && (
        <div className='px-5'>
          <div className='flex justify-center bg-green-50 border rounded-lg p-4'>
            <p className='text-green-500'>{message}</p>
          </div>
        </div>
      )}
      {error && (
        <div className='px-5'>
          <div className='flex justify-center bg-red-50 border border-red-200 rounded-lg p-4'>
            <p className='text-red-600'>Error: {error}</p>
          </div>
        </div>
      )}
      <CardHeader>
        <CardTitle>Sign up an account</CardTitle>
        <CardDescription>
          Enter your email below to signup an account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="signup-form" onSubmit={handleAuth}>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Create a Password</Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button
          type="submit"
          form="signup-form"
          className="w-full cursor-pointer"
          disabled={loading}
        >
          {loading ? <><Spinner size={23}/> Signing up</>  : 'Sign up'}
        </Button>
        <div className='flex justify-between items-center gap-3 py-3'>
            <hr className='w-30'></hr>
            <p className='text-gray-400'>Or</p>
            <hr className='w-30'></hr>
        </div>
        
        <Button
          type="button"
          variant="outline"
          className="w-full cursor-pointer"
          onClick={handleGoogleAuth}
          disabled={loading}
        >
          Sign up with Google
        </Button>
        <div className='flex items-center mt-2'>
            <p className='text-gray-500 text-sm'>Already have an account?</p>
            <Link href={'/login'}>
                <Button variant='link' className="cursor-pointer font-semibold">Log In</Button>
            </Link>
        </div>
      </CardFooter>
    </Card>
    </div>
  )
}

export default SignupPage