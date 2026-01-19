import Footer from "../components/Footer";

export default function Schedule() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <main className="flex-grow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h1 className="text-4xl sm:text-5xl font-serif font-normal text-gray-900 mb-12 text-center">
            Schedule
          </h1>
          
          <div className="space-y-8">
            <div className="border-l-4 border-gray-900 pl-8 py-4">
              <div className="text-xl font-semibold text-gray-900 mb-2">
                Friday, August 20, 2027
              </div>
              <div className="text-lg text-gray-700 mb-2">Welcome Reception</div>
              <div className="text-gray-600">
                <p>6:00 PM - 9:00 PM</p>
                <p>Location details coming soon</p>
              </div>
            </div>
            
            <div className="border-l-4 border-gray-900 pl-8 py-4">
              <div className="text-xl font-semibold text-gray-900 mb-2">
                Saturday, August 21, 2027
              </div>
              <div className="text-lg text-gray-700 mb-2">Wedding Ceremony</div>
              <div className="text-gray-600 mb-4">
                <p>4:00 PM</p>
                <p>Ceremony location coming soon</p>
              </div>
              
              <div className="text-lg text-gray-700 mb-2">Cocktail Hour</div>
              <div className="text-gray-600 mb-4">
                <p>5:00 PM - 6:00 PM</p>
                <p>Cocktail location coming soon</p>
              </div>
              
              <div className="text-lg text-gray-700 mb-2">Reception</div>
              <div className="text-gray-600">
                <p>6:00 PM - 11:00 PM</p>
                <p>Reception location coming soon</p>
              </div>
            </div>
            
            <div className="border-l-4 border-gray-900 pl-8 py-4">
              <div className="text-xl font-semibold text-gray-900 mb-2">
                Sunday, August 22, 2027
              </div>
              <div className="text-lg text-gray-700 mb-2">Farewell Brunch</div>
              <div className="text-gray-600">
                <p>10:00 AM - 12:00 PM</p>
                <p>Brunch location coming soon</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
