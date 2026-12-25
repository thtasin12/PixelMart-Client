"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";

import {
  Sparkles,
  Send,
  Bot,
  UserRound,
  LoaderCircle,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { apiFetch } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Product = {
  _id: string
  slug: string
  name: string
  category: string
  thumbnailUrl: string
  regularPrice: number
  discountPrice?: number | null
  sellerName: string
}

type ChatMessage = {
  role: "user" | "assistant"
  content: string
  products?: Product[]
  mode?: string
}

type ChatResponse = {
  success: boolean;
  data: {
    reply: string;
    products: Product[];
    mode: string;
  }
}

const suggestions = [
  "I need a React dashboard UI kit",
  "Show me website templates",
  "I want Tailwind CSS resources",
]

export function AIProductFinder() {
  const { user, isPending } = useAuth()

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm PixelMart AI. Tell me what kind of digital product you're looking for, and I'll help you discover relevant resources.",
    },
  ])

  const [draft, setDraft] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const shouldAutoScrollRef = useRef(true)
  const lastScrollTopRef = useRef(0)
  const hasInitializedRef = useRef(false)

  function handleMessagesScroll() {
    const container = messagesContainerRef.current
    if (!container) return

    const { scrollTop, scrollHeight, clientHeight } = container
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight
    const isNearBottom = distanceFromBottom <= 48

    if (isNearBottom) {
      shouldAutoScrollRef.current = true
    } else if (scrollTop < lastScrollTopRef.current) {
      shouldAutoScrollRef.current = false
    }

    lastScrollTopRef.current = scrollTop
  }

  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true
      return
    }

    const container = messagesContainerRef.current;
    if (!container || !shouldAutoScrollRef.current) return
    if (container.scrollHeight <= container.clientHeight) return

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    })
  }, [messages, busy])

  async function sendMessage(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    const text = draft.trim()

    if (!text || busy || !user) return

    const userMessage: ChatMessage = {
      role: "user",
      content: text,
    }

    const nextMessages = [
      ...messages,
      userMessage,
    ]

    shouldAutoScrollRef.current = true
    setMessages(nextMessages)
    setDraft("")
    setBusy(true)
    setError("")

    try {
      const response = await apiFetch<ChatResponse>(
        "/ai/chat",
        {
          method: "POST",
          body: JSON.stringify({
            messages: nextMessages.slice(-10).map(
              ({ role, content }) => ({
                role,
                content,
              })
            ),
          }),
        }
      )

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.data.reply,
          products: response.data.products,
          mode: response.data.mode,
        },
      ])
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "The AI assistant is temporarily unavailable."

      setError(message)
    } finally {
      setBusy(false)
    }
  }

  function useSuggestion(value: string) {
    setDraft(value)
  }

  return (
    <section 
    className="border-y border-border bg-muted/50 py-20 transition-colors"
    >

      <div 
      className="pm-shell grid gap-9 lg:grid-cols-[.75fr_1.25fr] lg:items-center"
      >

        <div>

          <div 
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-card-foreground"
          >
            <Sparkles 
            className="h-4 w-4 text-primary" 
            />
            PixelMart AI Assistant
          </div>

          <h2 
          className="mt-5 text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl"
          >
            Discover smarter.
            <br />
            Shop with confidence.
          </h2>

          <p 
          className="mt-5 max-w-md text-sm leading-7 text-muted-foreground"
          >
            Have a digital product in mind? Talk to PixelMart AI.
            Describe your project, ask questions and discover relevant
            products from our approved marketplace.
          </p>

          <div 
          className="mt-7 grid gap-3 text-sm text-muted-foreground"
          >
            <div 
            className="flex items-center gap-3"
            >
              <Sparkles 
              className="h-4 w-4 text-primary" 
              />
              Conversational product discovery
            </div>

            <div 
            className="flex items-center gap-3"
            >
              <Bot 
              className="h-4 w-4 text-primary" />
              Follow-up questions and guidance
            </div>

            <div 
            className="flex items-center gap-3"
            >
              <ArrowUpRight className="h-4 w-4 text-primary" />
              Recommendations from approved listings
            </div>
          </div>
        </div>

        <Card 
        className="overflow-hidden border-border bg-card text-card-foreground shadow-lg"
        >

          <CardHeader 
          className="border-b border-border bg-card"
          >

            <div 
            className="flex items-center gap-3"
            >

              <div 
              className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"
              >
                <Sparkles 
                className="h-5 w-5" />
              </div>

              <div 
              className="min-w-0 flex-1">
                <CardTitle 
                className="text-base">
                  PixelMart AI
                </CardTitle>

                <p 
                className="mt-1 text-xs text-muted-foreground"
                >
                  Your digital product assistant
                </p>
              </div>

              <span 
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <span 
                className="h-2 w-2 rounded-full bg-green-500" 
                />
                Ready
              </span>

            </div>
          </CardHeader>

          <CardContent 
          className="p-0"
          >

            {!isPending && !user ? (

              <div 
              className="p-8 text-center"
              >
                <Bot 
                className="mx-auto h-10 w-10 text-muted-foreground" />

                <h3 
                className="mt-4 font-semibold"
                >
                  Sign in to chat with AI
                </h3>

                <p 
                className="mt-2 text-sm text-muted-foreground"
                >
                  Log in to receive personalized product recommendations.
                </p>

                <Button 
                asChild 
                className="mt-5"
                >
                  <Link 
                  href="/login"
                  >
                    Log in
                    <ArrowUpRight 
                    className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

            ) : (

              <>
                <div
                  ref={messagesContainerRef}
                  onScroll={handleMessagesScroll}
                  className="grid max-h-117.5 min-h-75 content-start gap-5 overflow-y-auto p-4 sm:p-6"
                >

                  {messages.map((message, index) => (
                    <div
                      key={`${index}-${message.role}`}
                      className={`flex items-start gap-2.5 ${
                        message.role === "user"
                          ? "flex-row-reverse"
                          : ""
                      }`}
                    >

                      <div 
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-muted"
                      >
                        {message.role === "assistant" ? (
                          <Bot className="h-4 w-4 text-primary" />
                        ) : (
                          <UserRound 
                          className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>

                      <div className={`min-w-0 max-w-[88%] ${
                        message.role === "user" ? "text-right" : ""
                      }`}>

                        <div
                          className={`inline-block rounded-2xl px-4 py-3 text-left text-sm leading-6 ${
                            message.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          {message.content}
                        </div>

                        {message.products && message.products.length > 0 && (
                          <div className="mt-3 grid gap-2">

                            {message.products.map((product) => (
                              <Link
                                key={product._id}
                                href={`/products/${product.slug}`}
                                className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition hover:border-primary"
                              >

                                <div 
                                className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted"
                                >
                                  {product.thumbnailUrl && (
                                    <img
                                      src={product.thumbnailUrl}
                                      alt={product.name}
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-semibold text-foreground">
                                    {product.name}
                                  </p>

                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {product.category} · ৳
                                    {" "}
                                    {(
                                      product.discountPrice ??
                                      product.regularPrice
                                    ).toLocaleString("en-BD")}
                                  </p>

                                  <p className="mt-1 text-xs text-muted-foreground">
                                    By {product.sellerName}
                                  </p>
                                </div>

                                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />

                              </Link>
                            ))}

                          </div>
                        )}

                        {message.mode && (
                          <p className="mt-2 text-[10px] text-muted-foreground">
                            {message.mode === "ai"
                              ? "Gemini AI"
                              : "Catalogue-based suggestions"}
                          </p>
                        )}

                      </div>
                    </div>
                  ))}

                  {busy && (
                    <div className="flex items-center gap-2.5">
                      <div 
                      className="grid h-8 w-8 place-items-center rounded-full bg-muted"
                      >
                        <Bot className="h-4 w-4 text-primary" />
                      </div>

                      <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Thinking...
                      </div>
                    </div>
                  )}

                </div>

                {messages.length === 1 && (
                  <div 
                  className="flex flex-wrap gap-2 border-t border-border px-4 py-3 sm:px-6"
                  >
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => useSuggestion(suggestion)}
                        className="cursor-pointer rounded-full border border-border bg-background px-3 py-2 text-xs text-muted-foreground transition hover:border-primary hover:text-foreground"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="mx-4 mb-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive sm:mx-6"
                  >
                    {error}
                  </p>
                )}

                <form
                  onSubmit={sendMessage}
                  className="flex items-center gap-2 border-t border-border p-3 sm:p-4"
                >

                  <Input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Ask PixelMart AI something..."
                    maxLength={1200}
                    disabled={busy || !user}
                    className="min-w-0 flex-1 border-border bg-background text-foreground"
                  />

                  <Button
                    type="submit"
                    size="icon"
                    disabled={
                      busy ||
                      !user ||
                      draft.trim().length === 0
                    }
                    aria-label="Send message"
                  >
                    {busy ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>

                </form>

              </>
            )}

          </CardContent>
        </Card>
      </div>
    </section>
  )
}
