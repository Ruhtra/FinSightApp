"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Logo from "@/app/icon.png";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Validate credentials
      if (
        formData.email === "teste@gmail.com" &&
        formData.password === "1234"
      ) {
        // Save auth state to localStorage
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("userEmail", formData.email);

        // Redirect to dashboard
        router.push("/dashboard");
      } else {
        // Check which field is wrong
        if (formData.email !== "teste@gmail.com") {
          setError("Email incorreto. Verifique e tente novamente.");
        } else if (formData.password !== "1234") {
          setError("Senha incorreta. Verifique e tente novamente.");
        } else {
          setError("Email ou senha incorretos.");
        }
      }
    } catch (err) {
      setError("Erro inesperado ao fazer login. Tente novamente mais tarde.");
      console.error("[v0] Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-svh w-full overflow-hidden bg-gradient-to-br from-[#0f1117] via-[#1a1c2e] to-[#0f1117] flex items-center justify-center p-4">
      {/* Efeitos de fundo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl" />
      </div>

      {/* Card de Login */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-background/40 backdrop-blur-xl border border-foreground/10 rounded-3xl p-8 shadow-2xl">
          {/* Logo e Título */}
          <div className="flex flex-col items-center mb-8">
            {/* Logo placeholder */}
            <div className="w-20 h-20 rounded-2xl  flex items-center justify-center mb-2 ">
              <img
                src={Logo.src}
                alt="FinSight Logo"
                className="w-full h-full object-contain rounded-2xl"
              />
            </div>

            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
              FinSight
            </h1>
            <p className="text-sm text-foreground/50">
              Controle financeiro inteligente
            </p>
          </div>

          {error && (
            <Alert
              variant="destructive"
              className="mb-5 bg-red-500/10 border-red-500/50"
            >
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}

          {/* Formulário */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-sm font-semibold text-foreground/70"
              >
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="h-12 bg-foreground/5 border-foreground/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-semibold text-foreground/70"
              >
                Senha
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="h-12 bg-foreground/5 border-foreground/10 focus:border-cyan-500/50 focus:ring-cyan-500/20 pr-12"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/70 transition-colors"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-600 hover:via-purple-600 hover:to-pink-600 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>
          </form>

          {/* Links adicionais */}
          <div className="mt-6 text-center space-y-3">
            <Link
              href="/recuperar-senha"
              className="block text-sm text-foreground/50 hover:text-cyan-400 transition-colors"
            >
              Esqueceu sua senha?
            </Link>

            <div className="pt-4 border-t border-foreground/5">
              <p className="text-xs text-foreground/40">
                Não tem uma conta?{" "}
                <Link
                  href="/registrar"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                >
                  Criar conta
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Versão do app */}
        <div className="mt-6 text-center">
          <p className="text-xs text-foreground/30">Versão 1.0.0</p>
        </div>
      </div>
    </div>
  );
}
