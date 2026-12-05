export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">About EcoStore</h1>
        <p className="text-slate-600 leading-relaxed">
          EcoStore is a full-stack e-commerce platform built with Next.js App
          Router, MongoDB, Mongoose, Auth.js, Zustand, and Tailwind CSS.
        </p>
        <p className="text-slate-600 leading-relaxed">
          Our catalog spans electronics, home essentials, fitness gear, food,
          accessories, and more — backed by Cash on Delivery checkout, verified
          buyer reviews, and transparent order tracking from confirmation to
          delivery and returns.
        </p>
      </div>
    </div>
  );
}
