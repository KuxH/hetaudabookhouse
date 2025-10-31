import React from "react"
import { Link } from "react-router-dom"
import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa"

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center mb-4">
              <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">H</span>
              </div>
              <span className="ml-2 text-xl font-bold">Hetauda Book House</span>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              Your one-stop destination for quality stationery, books, sports
              equipment, and educational supplies in Hetauda, Nepal.
            </p>
            <div className="flex space-x-4 text-xl">
              <a
                href="https://www.facebook.com/hetaudabookhouse/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <FaFacebookF />
                <span className="sr-only">Facebook</span>
              </a>
              <a
                href="https://www.instagram.com/hetaudabookhouse/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <FaInstagram />
                <span className="sr-only">Instagram</span>
              </a>
              <a
                href="https://www.tiktok.com/@hetauda.book.house?lang=en"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <FaTiktok />
                <span className="sr-only">TikTok</span>
              </a>
              <a
                href="https://wa.me/9779855069735"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <FaWhatsapp />
                <span className="sr-only">WhatsApp</span>
              </a>
            </div>
          </div>
          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
            <div className="space-y-2 text-gray-300">
              <p>
                📍{" "}
                <a
                  href="https://maps.app.goo.gl/eDDnUnqStXY1QpSV8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Hetauda,4-Schoolroad
                </a>
              </p>
              <p>
                📞 Phone:{" "}
                <a href="tel:+97757523518" className="hover:text-white">
                  057-523518
                </a>
                ,{" "}
                <a href="tel:+9779855069735" className="hover:text-white">
                  9855069735
                </a>
              </p>
              <p className="flex items-center space-x-2">
                <FaWhatsapp className="text-green-500" />
                <a
                  href="https://wa.me/9779855069735"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  9855069735
                </a>
              </p>
              <p className="flex items-center space-x-2">
                <FaInstagram className="text-pink-500" />
                <a
                  href="https://www.instagram.com/hetaudabookhouse/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  @hetaudabookhouse
                </a>
              </p>
              <p className="flex items-center space-x-2">
                <FaTiktok className="text-black" />
                <a
                  href="https://www.tiktok.com/@hetauda.book.house?lang=en"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  @hetauda.book.house
                </a>
              </p>
              <p className="flex items-center space-x-2">
                <FaFacebookF className="text-blue-600" />
                <a
                  href="https://www.facebook.com/hetaudabookhouse/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  /hetaudabookhouse
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © {new Date().getFullYear()} Hetauda Book House. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
