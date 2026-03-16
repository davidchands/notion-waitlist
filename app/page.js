import Navbar from "components/Navbar";
import Hero from "components/Hero";

export default function Home() {
  return (
    <div className="bg-white opacity-95 w-full min-h-screen">
      <Navbar/>
      <main>
        <Hero/>
      </main>
    </div>
  );
}
