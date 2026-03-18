'use client'
import {useState} from 'react'
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

const page = () => {
    const [password, setPassword] = useState("")
    const [email, setEmail] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const supabase = createClient()
    const router = useRouter()
    

    async function handleAuth(event){
        event.preventDefault()

        try {
          if (loading) return
          setError("")
          setLoading(true)

          const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          })

          if (signInError) throw signInError
          router.push("/workspace")
        } catch (err) {
          setError(err?.message ?? "Login failed. Please try again.")
        } finally {
          setLoading(false)
        }
    }

  return (
    <div className='bg-gray-100 relative w-full min-h-screen px-5 flex items-center justify-center'>
    <Card className="w-full max-w-md shadow-2xl shadow-primary">
      <CardHeader>
        <CardTitle>Log in to your account</CardTitle>
        <CardDescription>
          Enter your email below to login to your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <div className='mb-4'>
            <div className='flex justify-center bg-red-50 border border-red-200 rounded-lg p-4'>
              <p className='text-red-600'>Error: {error}</p>
            </div>
          </div>
        )}
        <form id="login-form" onSubmit={handleAuth}>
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
                className={'bg-white'}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <a
                  href="#"
                  className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  Forgot your password?
                </a>
              </div>
              <Input 
                id="password" 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
               />
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button
          type="submit"
          form="login-form"
          className="w-full cursor-pointer"
          disabled={loading}
        >
          {loading ? <Spinner size={23}/> : "Log in"}
        </Button>
        <div className='flex justify-between items-center gap-3 py-3'>
            <hr className='w-30 '></hr>
            <p className='text-gray-400'>Or</p>
            <hr className='w-30'></hr>
        </div>
        
        <Button variant="outline" className="w-full cursor-pointer ">
          Log in with Google
        </Button>
      </CardFooter>
    </Card>
    </div>
  )
}

export default page