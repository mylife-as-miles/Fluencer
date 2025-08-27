import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#020817] text-white flex flex-col items-center p-6">
      <div className="w-full max-w-3xl">
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Personal Plan */}
          <Card className="bg-gradient-to-br from-[#0f2744] to-[#061325] border-0 rounded-3xl overflow-hidden p-8 text-white cursor-pointer hover:scale-105 transition-all ease-in-out">
            <h2 className="text-4xl font-bold mb-6">Personal</h2>
            <div className="mb-4">
              <span className="text-6xl font-bold">$197</span>
              <span className="text-xl text-gray-300">/yr</span>
            </div>
            <p className="text-xl mb-8 text-gray-300">Pay-per-credit</p>
            <Button className="py-5 w-full text-lg rounded-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end hover:scale-105 transition-all ease-in-out my-4">
              Subscribe Personal Yearly
            </Button>

            <div className="space-y-4 text-lg">
              <p>Only access by logging in</p>
              <p>75 avatars</p>
              <p>FHD only</p>
            </div>
          </Card>

          {/* Professional Plan */}
          <Card className="bg-gradient-to-br from-[#3a1744] to-[#1a0a20] border-0 rounded-3xl overflow-hidden p-8 text-white cursor-pointer hover:scale-105 transition-all ease-in-out">
            <h2 className="text-4xl font-bold mb-6">Professional</h2>
            <div className="mb-4">
              <span className="text-6xl font-bold">$297</span>
              <span className="text-xl text-gray-300">/yr</span>
            </div>
            <p className="text-xl mb-2">Pay once to upgrade</p>
            <p className="text-xl mb-8 text-gray-300">Pay-per-credit</p>
            <Button className="text-lg rounded-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-5 w-full hover:scale-105 transition-all ease-in-out my-4">
              Subscribe Professional Yearly
            </Button>

            <div className="space-y-4 text-lg">
              <p>FHD + 4K renders</p>
              <p>300 extra avatars (375 total)</p>
              <p>AI training</p>
            </div>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-[#3a1744] to-[#1a0a20] border-0 rounded-3xl overflow-hidden p-8 text-white cursor-pointer hover:scale-105 transition-all ease-in-out w-fit my-10 self-center justify-self-center">
          <h2 className="text-4xl font-bold mb-6">Credit Top-Up Options</h2>

          <div className="flex flex-col items-start justify-center gap-3 w-full">
            <p className="text-xl flex items-center justify-evenly w-full border border-brand-border p-3 rounded-xl">
              <span className="w-1/3">1000 credits</span>{" "}
              <span className="w-1/3">→</span>{" "}
              <span className="w-1/3">$9</span>
            </p>
            <p className="text-xl flex items-center justify-evenly w-full border border-brand-border p-3 rounded-xl">
              <span className="w-1/3">5000 credits</span>{" "}
              <span className="w-1/3">→</span>{" "}
              <span className="w-1/3">$29</span>
            </p>
            <p className="text-xl flex items-center justify-evenly w-full border border-brand-border p-3 rounded-xl">
              <span className="w-1/3">10000 credits</span>{" "}
              <span className="w-1/3">→</span>{" "}
              <span className="w-1/3">$49</span>
            </p>
          </div>
        </Card>

        {/* Credit Usage */}
        <div className="flex md:flex-row flex-col gap-4 md:justify-between">
          <div className="md:w-1/2 w-full border border-brand-border p-4 rounded-2xl">
            <h2 className="text-3xl font-bold mb-6">Credit Usage</h2>
            <div className="flex flex-col gap-3 w-full">
              <p className="text-xl flex items-center justify-evenly w-full">
                <span className="w-3/5">Generate 1 video (FHD)</span>
                <span className="w-1/5 text-center">→</span>
                <span className="w-1/5 text-right">1 credit</span>
              </p>
              <p className="text-xl flex items-center justify-evenly w-full">
                <span className="w-3/5">Generate 1 video (4K)</span>
                <span className="w-1/5 text-center">→</span>
                <span className="w-1/5 text-right">1 credit</span>
              </p>
              <p className="text-xl flex items-center justify-evenly w-full">
                <span className="w-3/5">Train your own avatar</span>
                <span className="w-1/5 text-center">→</span>
                <span className="w-1/5 text-right">10 credits</span>
              </p>
            </div>
          </div>

          <div className="md:w-1/2 w-full border border-brand-border p-4 rounded-2xl">
            <h2 className="text-3xl font-bold mb-6">Order Summary</h2>
            <div className="flex flex-col items-start justify-center gap-3 w-full space-y-2">
              <div className="text-xl justify-between flex w-full border-b border-b-brand-border">
                <p>Amount</p>
                <p>$20.00</p>
              </div>
              <div className="text-xl justify-between flex w-full border-b border-b-brand-border">
                <p>Credits</p>
                <p>100</p>
              </div>
              <div className="text-xl justify-between flex w-full border-b border-b-brand-border">
                <p className="font-semibold">Total</p>
                <p>$20.00</p>
              </div>
            </div>
            <Button className="text-white mt-4 font-bold text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 w-full hover:scale-105 transition-all ease-in-out rounded-full">
              Purchase Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
