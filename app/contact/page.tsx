"use client";

import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [subject, setSubject] = useState("")
    const [message, setMessage] = useState("")
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    async function submit(e: FormEvent) {
        e.preventDefault()
        setError("")
        setSuccess("")
        setBusy(true)
        try {
            const result = await apiFetch<{ message: string }>("/contact", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    email,
                    subject,
                    message
                })
            }
            )
            setSuccess(result.message)
            setName("")
            setEmail("")
            setSubject("")
            setMessage("")
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Could not send your message.")
        }
        finally {
            setBusy(false)
        }
    }
    return <section
        className="pm-shell grid min-h-[70vh] gap-10 py-16 lg:grid-cols-[.8fr_1.2fr] lg:items-start"
    >
        <div>
            <p
                className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]"
            >
                Contact
            </p>
            <h1
                className="mt-3 text-4xl font-semibold tracking-tighter sm:text-5xl"
            >
                Talk to the PixelMart team.
            </h1>
            <p
                className="mt-5 max-w-md text-sm leading-7 text-[#788178]"
            >
                Questions about a purchase, product listing, or creator application? Send a message and our support workflow will record it for review.
            </p>
            <div
                className="mt-8 rounded-2xl bg-[#edf3e5] p-5"
            >
                <p
                    className="text-sm font-semibold"
                >
                    Support hours
                </p>
                <p
                    className="mt-2 text-sm leading-6 text-[#6f7c6b]"
                >
                    This assignment demo does not send email or provide live support. Messages are securely stored in the application database for admin review.
                </p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>
                    Send a message
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form
                    onSubmit={submit}
                    className="grid gap-4"
                >
                    <div
                        className="grid gap-2"
                    >
                        <Label
                            htmlFor="contact-name"
                        >
                            Your name
                        </Label>
                        <Input
                            id="contact-name"
                            value={name}
                            onChange={e => setName(e.target.value)} required minLength={2} maxLength={80}
                        />
                    </div>
                    <div
                        className="grid gap-2"
                    >
                        <Label
                            htmlFor="contact-email"
                        >
                            Email
                        </Label>
                        <Input
                            id="contact-email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            maxLength={160}
                        />
                    </div>
                    <div
                        className="grid gap-2"
                    ><Label
                        htmlFor="contact-subject"
                    >
                            Subject
                        </Label>
                        <Input
                            id="contact-subject"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                            required
                            minLength={3}
                            maxLength={120}
                        />
                    </div>
                    <div
                        className="grid gap-2"
                    >
                        <Label
                            htmlFor="contact-message"
                        >
                            Message
                        </Label>
                        <Textarea
                            id="contact-message"
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            required
                            minLength={10}
                            maxLength={3000}
                            rows={6}
                        />
                    </div>
                    {
                        error && <p
                            role="alert"
                            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                        >
                            {error}
                        </p>
                    }
                    {
                        success && <p
                            role="status"
                            className="rounded-xl bg-[#eef4e6] p-3 text-sm text-[#52684a]"
                        >
                            {success}
                        </p>
                    }
                    <Button
                        type="submit"
                        disabled={busy}
                    >
                        {
                            busy ? "Sending…" : "Send message"
                        }
                    </Button>
                </form>
            </CardContent>
        </Card>
    </section>
}
