import { FlowerArt } from "./FlowerArt";

export function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="container-page grid max-w-5xl gap-10 pt-10 md:grid-cols-2 md:items-center">
      <div className="hidden md:block">
        <div className="aspect-square rounded-[1.75rem] bg-protea-tint p-6">
          <FlowerArt art={{ c: "wrap", w: "#F3E6EA", rb: "#C9285F", b: [["peony", "#F5C6CF", 4], ["rose", "#EE7FA6", 4], ["ranunculus", "#F2735E", 3], ["eucalyptus", "#8FA89B", 3]] }} seed="auth" className="size-full" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-[2.3rem]">{title}</h1>
        <p className="mt-2 mb-7 text-muted">{intro}</p>
        {children}
      </div>
    </div>
  );
}
