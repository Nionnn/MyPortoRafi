import Home from "@/components/home";
import {site} from "@/lib/store";
export const dynamic="force-dynamic";
export default async function Page(){
  return <Home content={(await site()).content}/>;
}
