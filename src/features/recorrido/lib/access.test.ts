import { test } from "node:test";
import assert from "node:assert/strict";
import { isTourOwner, resolveTourUser, type TourIdentityApi } from "./access.ts";
import type { SessionUser } from "@/types/api/auth";

const user = (over: Partial<SessionUser> = {}): SessionUser => ({
  id: "1",
  email: "demo@gestionatupadel.com",
  name: "Lucía Ferraro",
  clubId: "c-demo",
  clubName: "Distrito Pádel",
  role: "owner",
  mustChangePassword: false,
  ...over,
});

/** An API that knows one user and one club, and remembers what it was asked. */
function fakeApi(who: SessionUser | Error, slug: string | Error = "distrito-padel") {
  const asked: string[] = [];
  const api: TourIdentityApi = {
    async me(token) {
      asked.push(`me:${token}`);
      if (who instanceof Error) throw who;
      return { user: who };
    },
    async club(token) {
      asked.push(`club:${token}`);
      if (slug instanceof Error) throw slug;
      return { slug };
    },
  };
  return { api, asked };
}

test("the owner of the demo club gets in", async () => {
  const { api } = fakeApi(user());
  assert.equal((await resolveTourUser("t", api))?.email, "demo@gestionatupadel.com");
});

test("without a session nobody is asked and nobody gets in", async () => {
  const { api, asked } = fakeApi(user());
  assert.equal(await resolveTourUser(null, api), null);
  assert.deepEqual(asked, []);
});

test("the staff of the demo club does not get in", async () => {
  const { api } = fakeApi(
    user({ id: "2", email: "recepcion.distrito@gestionatupadel.com", role: "staff" }),
  );
  assert.equal(await resolveTourUser("t", api), null);
});

test("another owner of the demo club does not get in", async () => {
  const { api } = fakeApi(user({ id: "3", email: "socio@distrito.test" }));
  assert.equal(await resolveTourUser("t", api), null);
});

test("the owner of another club does not get in", async () => {
  const { api } = fakeApi(
    user({ id: "4", email: "owner@otroclub.test", clubId: "c-otro", clubName: "Otro club" }),
    "otro-club",
  );
  assert.equal(await resolveTourUser("t", api), null);
});

test("the demo user moved to another club, or demoted to staff, loses it", async () => {
  assert.equal(await resolveTourUser("t", fakeApi(user(), "otro-club").api), null);
  assert.equal(await resolveTourUser("t", fakeApi(user({ role: "staff" })).api), null);
});

test("a forged or expired token (the API says 401) does not get in", async () => {
  const { api } = fakeApi(new Error("401"));
  assert.equal(await resolveTourUser("forged", api), null);
});

test("if the API cannot say which club it is, it does not get in", async () => {
  const { api } = fakeApi(user(), new Error("500"));
  assert.equal(await resolveTourUser("t", api), null);
});

test("the email is compared whole: look-alikes do not pass", () => {
  assert.equal(isTourOwner(user({ email: "DEMO@gestionatupadel.com " })), true);
  assert.equal(isTourOwner(user({ email: "demo@gestionatupadel.com.ar" })), false);
  assert.equal(isTourOwner(user({ email: "otrademo@gestionatupadel.com" })), false);
  assert.equal(isTourOwner(null), false);
});
