"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Construction, ArrowLeft } from "lucide-react"

export default function ResetPasswordPage() {
  return (
    <div className="h-svh w-full overflow-hidden bg-gradient-to-br from-[#0f1117] via-[#1a1c2e] to-[#0f1117] flex items-center justify-center p-4">
      {/* Efeitos de fundo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Card de Construção */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-background/40 backdrop-blur-xl border border-foreground/10 rounded-3xl p-8 shadow-2xl text-center">
          {/* Ícone de construção */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center border border-amber-500/30">
              <Construction className="w-10 h-10 text-amber-400" />
            </div>
          </div>

          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
            Página em Construção
          </h1>

          <p className="text-foreground/60 mb-6">
            A funcionalidade de recuperação de senha ainda está sendo desenvolvida. Em breve você poderá redefinir sua
            senha!
          </p>

          <Link href="/login">
            <Button className="w-full h-12 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-600 hover:via-purple-600 hover:to-pink-600 shadow-lg shadow-cyan-500/20">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar para o Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
