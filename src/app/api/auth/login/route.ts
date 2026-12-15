import { NextResponse } from "next/server";
import * as z from "zod";
import { API_MOCK } from "@/lib/env";
import { apiServerFetch } from "@/lib/api/server-client";
import { ApiError } from "@/lib/api/api-error";
import { browserHeaders } from "@/lib/api/proxy";
import {
  createMockSessionToken,
  setSessionCookie,
} from "@/lib/session";
import { logger } from "@/lib/logger";
import { withLoginFormPost } from "@/lib/api/login-form-post";
import type {
  ApiLoginResponse,
  LoginResponse,
  SessionUser,
} from "@/types/api/auth";

const loginSchema = z.object({
  email: z.email("Ingresá un email válido."),
  password: z.string().min(1, "La contraseña es obligatoria."),
});

/** Canned session used only while API_MOCK is on. */
function buildMockSession(email: string): { token: string; user: SessionUser } {
  const user: SessionUser = {
    id: "mock-user-1",
    email,
    name: "Staff Demo",
    clubId: "mock-club-1",
    clubName: "Club Demo Pádel",
    role: "owner",
    mustChangePassword: false,
  };
  return { token: createMockSessionToken(user), user };
}

export function POST(request: Request): Promise<NextResponse> {
  return withLoginFormPost(request, { home: "/panel", login: "/login" }, login);
}

async function login(body: unknown): Promise<NextResponse> {
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        message: "Datos de ingreso inválidos.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 422 },
    );
  }

  const { email, password } = parsed.data;

  try {
    const { token, user } = API_MOCK
      ? buildMockSession(email)
      : await apiServerFetch<ApiLoginResponse>("/auth/login", {
          method: "POST",
          body: { email, password },
          headers: await browserHeaders(),
        });

    await setSessionCookie(token);

    const body: LoginResponse = { user };
    return NextResponse.json(body, { status: 200 });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: error.message, fieldErrors: error.fieldErrors },
        { status: error.status },
      );
    }
    logger.error("auth.login", "Unexpected login failure", {
      error: String(error),
    });
    return NextResponse.json(
      { message: "No pudimos procesar el ingreso. Intentá de nuevo." },
      { status: 500 },
    );
  }
}
