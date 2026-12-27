import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useLogin } from './useAuthMutations';
import { useAuth } from '@/hooks/useAuth';
import { ApiError } from '@/api/client';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'Futbold';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

export function LoginPage() {
  const { user, isLoading } = useAuth();
  const loginMutation = useLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  // If already authenticated, redirect to /roster
  if (!isLoading && user) return <Navigate to="/roster" replace />;
  if (isLoading) return null;

  function onSubmit(values: LoginFormValues) {
    loginMutation.mutate(values, {
      onError: (error) => {
        const message =
          error instanceof ApiError && error.status === 429
            ? 'Too many failed attempts. Try again in 15 minutes.'
            : 'Invalid username or password.';
        form.setError('root', { message });
      },
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm">
        {logoUrl && (
          <div className="flex justify-center mb-4">
            <img src={logoUrl} alt={teamName} className="h-12 w-auto object-contain" />
          </div>
        )}
        <h1 className="text-xl font-semibold text-foreground">Welcome back</h1>
        <p className="text-lg font-normal text-muted-foreground mb-6">
          Sign in to {teamName}
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="username" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} autoComplete="current-password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.formState.errors.root && (
              <p className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
