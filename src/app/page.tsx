import { redirect } from "next/navigation";

const HomePage = () => {
  redirect("/explore");
};

export { HomePage as default };
