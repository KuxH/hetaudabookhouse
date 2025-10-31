import React from "react"

const Contact = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Contact Us</h1>
        <p className="text-gray-600 mb-8">
          We'd love to hear from you. Reach out via phone, WhatsApp, or our
          social channels.
        </p>

        <div className="bg-white shadow rounded-lg p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Phone</h2>
            <p className="text-gray-700">
              <a
                href="tel:+97757523518"
                className="text-primary-600 hover:underline"
              >
                057-523518
              </a>
              ,{" "}
              <a
                href="tel:+9779855069735"
                className="text-primary-600 hover:underline"
              >
                9855069735
              </a>
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              WhatsApp
            </h2>
            <p className="text-gray-700">
              <a
                href="https://wa.me/9779855069735"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 hover:underline"
              >
                Chat on WhatsApp (9855069735)
              </a>
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Social Media
            </h2>
            <ul className="space-y-2">
              <li>
                Facebook:{" "}
                <a
                  href="https://www.facebook.com/hetaudabookhouse/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  /hetaudabookhouse
                </a>
              </li>
              <li>
                Instagram:{" "}
                <a
                  href="https://www.instagram.com/hetaudabookhouse/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  @hetaudabookhouse
                </a>
              </li>
              <li>
                TikTok:{" "}
                <a
                  href="https://www.tiktok.com/@hetauda.book.house?lang=en"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  @hetauda.book.house
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Location
            </h2>
            <p className="text-gray-700">
              <a
                href="https://maps.app.goo.gl/eDDnUnqStXY1QpSV8"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 hover:underline"
              >
                Hetauda-4,Schoolroad
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
