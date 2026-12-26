"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, LoaderCircle } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import {
  resolvePostLoginDestination,
  safeNextPath,
} from "@/lib/auth-redirect"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

function messageOf(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again."
}

export function LoginForm() {
  const params = useSearchParams()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setBusy(true)
    let navigating = false

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      })

      if (result.error) {
        throw new Error(result.error.message ?? "Login failed")
      }

      const sessionResult = await authClient.getSession({
        query: { disableCookieCache: true },
        fetchOptions: { cache: "no-store" },
      })

      if (sessionResult.error) {
        throw new Error(
          sessionResult.error.message ??
            "Could not verify your login session. Please try again.",
        )
      }

      const freshUser = sessionResult.data?.user as
        | { role?: string }
        | undefined

      if (!freshUser) {
        throw new Error(
          "Your session could not be established. Please try again.",
        )
      }

      const destination = resolvePostLoginDestination(
        freshUser.role,
        params.get("next"),
      )

      toast.success("Welcome back to PixelMart.")
      navigating = true
      window.location.replace(destination)
    } catch (e) {
      setError(messageOf(e))
    } finally {
      if (!navigating) {
        setBusy(false)
      }
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
          Welcome back
        </p>

        <CardTitle className="text-3xl tracking-tighter">
          Log in to PixelMart
        </CardTitle>

        <CardDescription>
          Sign in to purchase products and manage your workspace.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>

            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>

            <div className="relative">
              <Input
                id="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-12"
                placeholder="Your password"
              />

              <button
                type="button"
                onClick={() => setShow((value) => !value)}
                className="absolute right-3 top-3 cursor-pointer text-[#879187]"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="w-full"
          >
            {busy && (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            )}
            Log in
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#e7ebe4]" />

          <span className="text-xs text-[#8a948b]">OR</span>

          <div className="h-px flex-1 bg-[#e7ebe4]" />
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={async () => {
            setError("")

            const result = await authClient.signIn.social({
              provider: "google",
              callbackURL:
                safeNextPath(params.get("next")) ?? "/dashboard",
            })

            if (result.error) {
              setError(
                result.error.message ??
                  "Google sign-in is unavailable.",
              )
            }
          }}
        >
          Continue with Google
        </Button>

        <p className="mt-5 text-center text-sm text-[#7a847b]">
          New to PixelMart?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#52684a]"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}

export function RegisterForm() {
  const router = useRouter()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [image, setImage] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const strong = /^(?=.*[a-z])(?=.*[A-Z]).{6,128}$/

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (!strong.test(password)) {
      setError(
        "Password must be at least 6 characters and include uppercase and lowercase letters.",
      )
      return
    }

    setBusy(true)

    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        ...(image ? { image } : {}),
        callbackURL: "/",
      })

      if (result.error) {
        throw new Error(
          result.error.message ?? "Registration failed",
        )
      }

      toast.success("Your Buyer account has been created.")

      router.replace("/dashboard/buyer")
      router.refresh()
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]">
          Join the community
        </p>

        <CardTitle className="text-3xl tracking-tighter">
          Create your account
        </CardTitle>

        <CardDescription>
          New accounts start with Buyer access. Seller access requires
          approval.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Full name</Label>

            <Input
              id="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>

            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="image">Profile photo URL</Label>

            <Input
              id="image"
              type="url"
              required
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>

            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />

            <p className="text-xs text-[#879187]">
              Must contain at least one uppercase and one lowercase
              letter.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="w-full"
          >
            {busy && (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            )}
            Create Buyer account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[#7a847b]">
          Already registered?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#52684a]"
          >
            Log in
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}