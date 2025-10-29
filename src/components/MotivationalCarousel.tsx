import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

const motivationalQuotes = [
  "Health is wealth. Invest in your body today!",
  "Clean habits lead to a cleaner life. Stay hygienic!",
  "Every small step towards health counts. Keep going!",
  "Hygiene is the first step to self-respect.",
  "Your body deserves the best care. Start now!",
  "Healthy habits create a healthy future.",
  "Cleanliness is next to godliness. Practice it daily!",
  "Wellness begins with what you do every day.",
  "Take care of your body, it's the only place you have to live.",
  "Hygiene habits build character and confidence."
];

export const MotivationalCarousel = () => {
  return (
    <div className="w-full max-w-2xl mx-auto mb-4">
      <Carousel
        plugins={[
          Autoplay({
            delay: 4000,
          }),
        ]}
        className="w-full"
      >
        <CarouselContent>
          {motivationalQuotes.map((quote, index) => (
            <CarouselItem key={index}>
              <div className="flex items-center justify-center p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20">
                <p className="text-center text-lg font-medium text-foreground italic">
                  "{quote}"
                </p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};
