"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Camera,
  Check,
  X,
  User,
  Mail,
  Pencil,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/theme-provider";

interface UserData {
  nome: string;
  email: string;
  foto: string;
}

export default function Configuracoes() {
  const [isEditing, setIsEditing] = useState(false);
  const { theme, setTheme } = useTheme();

  const [userData, setUserData] = useState<UserData>({
    nome: "João da Silva",
    email: "joao@email.com",
    foto: "/diverse-user-avatars.png",
  });

  const [editData, setEditData] = useState<UserData>(userData);

  const handleEdit = () => {
    setEditData(userData);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditData(userData);
    setIsEditing(false);
  };

  const handleSave = () => {
    setUserData(editData);
    setIsEditing(false);
  };

  const handleInputChange = (field: keyof UserData, value: string) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const themeOptions = [
    { value: "system", label: "Sistema", icon: Monitor },
    { value: "light", label: "Claro", icon: Sun },
    { value: "dark", label: "Escuro", icon: Moon },
  ] as const;

  return (
    <div className="h-svh overflow-hidden bg-background flex flex-col pb-16 md:pb-0">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* HEADER */}
        <div className="h-11 flex items-center justify-between px-3 border-b border-foreground/10 bg-background/60 backdrop-blur-md shrink-0">
          <Link href="/dashboard">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-cyan-400 hover:bg-cyan-500/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xs font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            CONFIGURAÇÕES
          </h1>
          <div className="w-7" />
        </div>

        {/* CONTEÚDO */}
        <div className="flex-1 overflow-y-auto px-3 py-4 md:px-6 md:py-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* CARD DO PERFIL */}
            <Card className="p-4 md:p-6 bg-gradient-to-br from-cyan-500/10 via-purple-500/5 to-pink-500/10 border border-foreground/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />

              <div className="relative z-10 flex flex-col items-center">
                {/* Avatar */}
                <div className="relative group">
                  <Avatar className="h-24 w-24 border-4 border-cyan-500/30 shadow-xl shadow-cyan-500/20">
                    <AvatarImage
                      src={userData.foto || "/placeholder.svg"}
                      alt={userData.nome}
                    />
                    <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-purple-500 text-white font-bold text-2xl">
                      {userData.nome
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center shadow-lg border-2 border-background">
                      <Camera className="w-4 h-4 text-white" />
                    </button>
                  )}
                </div>

                {/* Nome e email (visualização) */}
                {!isEditing && (
                  <div className="mt-3 text-center">
                    <h2 className="text-lg font-bold text-foreground">
                      {userData.nome}
                    </h2>
                    <p className="text-xs text-foreground/60">
                      {userData.email}
                    </p>
                    <span className="inline-block mt-2 px-3 py-1 text-[10px] font-semibold bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 rounded-full border border-cyan-500/30">
                      Premium
                    </span>
                  </div>
                )}
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* INFORMAÇÕES DO USUÁRIO */}
              <Card className="p-3 md:p-4 bg-card/50 border border-foreground/10">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                    Informações Pessoais
                  </h3>
                  {!isEditing && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
                      onClick={handleEdit}
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      Editar
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  {/* Nome */}
                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-foreground/50 uppercase flex items-center gap-1.5">
                      <User className="w-3 h-3" />
                      Nome completo
                    </Label>
                    {isEditing ? (
                      <Input
                        type="text"
                        value={editData.nome}
                        onChange={(e) =>
                          handleInputChange("nome", e.target.value)
                        }
                        className="h-9 text-sm bg-background/60 border-cyan-500/30 focus:border-cyan-500"
                      />
                    ) : (
                      <div className="h-9 px-3 flex items-center text-sm text-foreground bg-foreground/[0.02] rounded-md border border-foreground/5">
                        {userData.nome}
                      </div>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-foreground/50 uppercase flex items-center gap-1.5">
                      <Mail className="w-3 h-3" />
                      E-mail
                    </Label>
                    {isEditing ? (
                      <Input
                        type="email"
                        value={editData.email}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        className="h-9 text-sm bg-background/60 border-purple-500/30 focus:border-purple-500"
                      />
                    ) : (
                      <div className="h-9 px-3 flex items-center text-sm text-foreground bg-foreground/[0.02] rounded-md border border-foreground/5">
                        {userData.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Botões de ação */}
                {isEditing && (
                  <div className="flex gap-2 mt-4 pt-3 border-t border-foreground/5">
                    <Button
                      variant="outline"
                      className="flex-1 h-9 text-xs border-foreground/10 hover:bg-foreground/5 bg-transparent"
                      onClick={handleCancel}
                    >
                      <X className="w-3.5 h-3.5 mr-1.5" />
                      Cancelar
                    </Button>
                    <Button
                      className="flex-1 h-9 text-xs bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                      onClick={handleSave}
                    >
                      <Check className="w-3.5 h-3.5 mr-1.5" />
                      Salvar
                    </Button>
                  </div>
                )}
              </Card>

              {/* Aparência */}
              <Card className="p-3 md:p-4 bg-card/50 border border-foreground/10">
                <h3 className="text-xs font-semibold text-foreground/70 uppercase tracking-wider mb-3">
                  Aparência
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const isActive = theme === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => setTheme(option.value)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all duration-200 ${
                          isActive
                            ? "bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border-cyan-500/50 shadow-lg shadow-cyan-500/10"
                            : "bg-foreground/[0.02] border-foreground/5 hover:border-foreground/20"
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            isActive
                              ? "bg-gradient-to-br from-cyan-500 to-purple-500"
                              : "bg-foreground/10"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 ${
                              isActive ? "text-white" : "text-foreground/60"
                            }`}
                          />
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            isActive ? "text-cyan-400" : "text-foreground/60"
                          }`}
                        >
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Preferências */}
              <Card className="p-3 md:p-4 bg-card/50 border border-foreground/10">
                <h3 className="text-xs font-semibold text-foreground/70 uppercase tracking-wider mb-3">
                  Preferências
                </h3>

                <div className="space-y-2">
                  <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-foreground/[0.02] border border-foreground/5 hover:bg-foreground/[0.04] transition-colors">
                    <span className="text-sm text-foreground/80">
                      Notificações
                    </span>
                    <ChevronLeft className="w-4 h-4 text-foreground/40 rotate-180" />
                  </button>
                  <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-foreground/[0.02] border border-foreground/5 hover:bg-foreground/[0.04] transition-colors">
                    <span className="text-sm text-foreground/80">
                      Privacidade
                    </span>
                    <ChevronLeft className="w-4 h-4 text-foreground/40 rotate-180" />
                  </button>
                  <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-foreground/[0.02] border border-foreground/5 hover:bg-foreground/[0.04] transition-colors">
                    <span className="text-sm text-foreground/80">
                      Ajuda e Suporte
                    </span>
                    <ChevronLeft className="w-4 h-4 text-foreground/40 rotate-180" />
                  </button>
                </div>
              </Card>

              {/* Conta */}
              <Card className="p-3 md:p-4 bg-card/50 border border-foreground/10">
                <h3 className="text-xs font-semibold text-foreground/70 uppercase tracking-wider mb-3">
                  Conta
                </h3>

                <div className="space-y-2">
                  <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-foreground/[0.02] border border-foreground/5 hover:bg-foreground/[0.04] transition-colors">
                    <span className="text-sm text-foreground/80">
                      Alterar senha
                    </span>
                    <ChevronLeft className="w-4 h-4 text-foreground/40 rotate-180" />
                  </button>
                  <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-foreground/[0.02] border border-foreground/5 hover:bg-foreground/[0.04] transition-colors">
                    <span className="text-sm text-foreground/80">
                      Exportar dados
                    </span>
                    <ChevronLeft className="w-4 h-4 text-foreground/40 rotate-180" />
                  </button>

                  <Separator className="my-2 bg-foreground/5" />

                  <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                    <span className="text-sm text-red-400">Sair da conta</span>
                  </button>
                  <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-colors">
                    <span className="text-sm text-red-400/70">
                      Excluir conta
                    </span>
                  </button>
                </div>
              </Card>
            </div>

            {/* Versão */}
            <div className="text-center py-2">
              <p className="text-[10px] text-foreground/30">FinSight v1.0.0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
