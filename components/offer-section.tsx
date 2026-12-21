import { Button } from "@/components/ui/button";

export function OfferSection() {
  return (  
        <section className="bg-gradient-to-b from-[#fdf0e4] to-[#FBF3EE] py-16 px-4">
          <div className="text-center flex flex-col justify-center items-center gap-8">
            <div>
              <h2 className="text-4xl font-normal text-[#1F2937] md:text-6xl mb-4">
                What’s <span className="italic font-normal">next</span>?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Book now to speak with an experienced doctor
              </p>
            </div>

            <img
              className="aspect-video w-full max-w-5xl rounded-3xl object-cover md:w-2/3 lg:w-1/2"
              src="/surf-wet-2k.webp"
              alt="Two surfers high-fiving in the ocean"
            />

        <Button
          asChild
          className="h-14 md:h-16 px-12 md:px-24 text-lg md:text-xl font-semibold bg-secondary text-white rounded-xl hover:bg-secondary/90 transition"
        >
          <a href="/booking">Book Now</a>
        </Button>
          </div>
        </section>
    );
}
