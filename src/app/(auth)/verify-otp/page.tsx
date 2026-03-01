import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import VerifyOtpContent from "./VerifyOtpContent";

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 size={24} className="animate-spin text-[#C9A84C]" />
      </div>
    }>
      <VerifyOtpContent />
    </Suspense>
  );
}
 
 