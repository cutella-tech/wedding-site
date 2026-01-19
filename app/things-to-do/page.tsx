import Footer from "../components/Footer";

export default function ThingsToDo() {
  return (
    <div className="flex flex-col min-h-screen">
      
      <main className="flex-grow">
        <div className="bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h1 className="text-4xl sm:text-5xl font-light text-gray-900 mb-12 text-center">
              Things To Do
            </h1>
            
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <div className="text-2xl font-medium text-gray-900 mb-4">
                Local recommendations coming soon
              </div>
              <p className="text-gray-600 mb-4">
                We're putting together a list of our favorite local spots, attractions, and activities for you to enjoy while visiting.
              </p>
              <p className="text-gray-600">
                Check back soon for restaurant recommendations, sightseeing ideas, and more!
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
