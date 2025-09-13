import { auth, signIn, signOut } from "@/auth";
import { Button } from "../ui/button";

export default async function LoginButton() {
  const session = await auth();
  // console.log("Session:", session);
  const user = session?.user;

  return user ? (
    <>
      <h2 className="text-2xl">Welcome {user.name}</h2>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button
          type="submit"
          className="cursor-pointer p-2 border-2 bg-blue-400 rounded-md text-white"
        >
          Sign Out
        </button>
      </form>
    </>
  ) : (
    <>
      {/* <h2 className="text-xl">You are not autheticated. click below to signin</h2> */}
      <form className="mx-5"
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/secret" });
        }}
      >
        <Button
          type="submit"
          className="cursor-pointer p-2 border-2 bg-blue-400 rounded-md text-white w-full "
        >
          Sign In With Google
        </Button>
      </form>
    </>
  );
}
