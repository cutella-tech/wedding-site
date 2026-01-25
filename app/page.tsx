import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import Countdown from "./components/Countdown";
import Image from "next/image";

const flowerImages = [
  {
    src: "/images/wedding-1.jpg",
    alt: "Bouquet 1",
    position: "left",
    topOffset: 0,
  },
  {
    src: "/images/wedding-2.jpg",
    alt: "Bouquet 2",
    position: "right",
    topOffset: 15,
  },
  {
    src: "/images/wedding-3.jpg",
    alt: "Bouquet 3",
    position: "left",
    topOffset: 30,
  },
  {
    src: "/images/wedding-4.jpg",
    alt: "Bouquet 4",
    position: "right",
    topOffset: 45,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {flowerImages.map((image, index) => (
        <div 
          key={index} 
          className={`fixed top-0 h-64 w-64 pointer-events-none z-0 ${
            image.position === 'left' ? 'left-4' : 'right-4'
          }`}
          style={{
            top: `${image.topOffset}%`,
            opacity: 0.4,
          }}
        >
          <Image
            src={image.src}
            alt={image.alt}
            width={256}
            height={256}
            className="w-full h-auto object-cover rounded-lg"
            priority={index === 0}
          />
        </div>
      ))}
      
      <main className="flex-grow relative z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
          <div className="text-center space-y-4">
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-normal text-gray-900 mb-6 tracking-tight leading-none">
              Marta &amp; Robert
            </h1>
            
            <Navigation />
            
            <div className="mt-12 sm:mt-16 space-y-3 text-center">
              <div className="text-2xl sm:text-3xl font-serif font-normal text-gray-900">
                Robert Manschke
              </div>
              <div className="text-xl text-gray-600">and</div>
              <div className="text-2xl sm:text-3xl font-serif font-normal text-gray-900">
                Marta Kakol
              </div>
              
              <div className="text-lg text-gray-600 mt-6 sm:mt-8">
                August 21, 2027
              </div>
              
              <div className="mt-6 sm:mt-8">
                <Countdown />
              </div>
              
              <div className="mt-8">
                <a
                  href="/rsvp"
                  className="inline-block bg-gray-900 text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors"
                >
                  RSVP
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
