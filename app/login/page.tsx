import { login, signup } from './actions'

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ message: string }>
}) {
    const { message } = await searchParams
    return (
        <div className="flex-1 flex flex-col w-full px-8 sm:max-w-md justify-center gap-2 min-h-screen mx-auto">
            <form className="animate-in flex-1 flex flex-col w-full justify-center gap-2 text-foreground">
                <h1 className="text-4xl font-serif font-bold mb-6 text-center text-primary">LoveLine.</h1>

                <label className="text-md" htmlFor="email">
                    Email
                </label>
                <input
                    className="rounded-md px-4 py-2 bg-inherit border mb-6"
                    name="email"
                    placeholder="you@example.com"
                    required
                />
                <label className="text-md" htmlFor="password">
                    Password
                </label>
                <input
                    className="rounded-md px-4 py-2 bg-inherit border mb-6"
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    required
                />

                <div className="flex gap-4">
                    <button
                        formAction={login}
                        className="bg-primary hover:bg-primary-light text-white rounded-md px-4 py-2 text-foreground mb-2 flex-1 transition-colors"
                    >
                        Sign In
                    </button>
                    <button
                        formAction={signup}
                        className="border border-foreground/20 rounded-md px-4 py-2 text-foreground mb-2 flex-1 hover:bg-gray-100 transition-colors"
                    >
                        Sign Up
                    </button>
                </div>

                {message && (
                    <p className="mt-4 p-4 bg-foreground/10 text-foreground text-center">
                        {message}
                    </p>
                )}
            </form>
        </div>
    )
}
