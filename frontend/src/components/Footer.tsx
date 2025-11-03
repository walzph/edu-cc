import React from 'react';
import Link from 'next/link';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-800 text-white mt-12">
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-4 md:mb-0">
                        <p className="text-sm">
                            &copy; {new Date().getFullYear()} OER Platform. All published resources licensed under CC BY-SA 4.0.
                        </p>
                    </div>
                    <ul className="flex gap-6 text-sm">
                        <li>
                            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="hover:text-blue-400">
                                CC BY-SA 4.0
                            </a>
                        </li>
                        <li>
                            <Link href="/about" className="hover:text-blue-400">
                                About
                            </Link>
                        </li>
                        <li>
                            <Link href="/contact" className="hover:text-blue-400">
                                Contact
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
