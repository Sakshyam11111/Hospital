import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react';

const Hero = () => {
  const scrollToContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.querySelector('#contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-gray-50 pt-16"
    >
      <div className="container mx-auto px-6 py-20">
        <div className="flex flex-col items-center text-center">
          <div className="mb-8 animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-4">
              Sakshyam Shrestha
            </h1>
            <div className="h-1 w-24 bg-blue-600 mx-auto mb-6"></div>
            <h2 className="text-2xl md:text-3xl text-gray-700 mb-4">
              UI/UX Designer & Frontend Developer
            </h2>
            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Passionate about creating beautiful, responsive user interfaces with 40+ personal
              projects and real-world experience
            </p>
          </div>

          <div className="flex flex-wrap gap-4 justify-center mb-12">
            <a
              href="#contact"
              onClick={scrollToContact}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1 font-medium"
            >
              Get In Touch
            </a>
            <a
              href="https://github.com/sakshyamshrestha"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 border-2 border-gray-800 text-gray-800 rounded-lg hover:bg-gray-800 hover:text-white transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1 font-medium"
            >
              View GitHub
            </a>
          </div>

          <div className="flex gap-6 mb-12">
            <a
              href="https://github.com/sakshyamshrestha"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-blue-600 transition-colors transform hover:scale-110"
              aria-label="GitHub"
            >
              <Github size={28} />
            </a>
            <a
              href="https://linkedin.com/in/sakshyamshrestha"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-blue-600 transition-colors transform hover:scale-110"
              aria-label="LinkedIn"
            >
              <Linkedin size={28} />
            </a>
            <a
              href="mailto:sakshyamshrestha111@gmail.com"
              className="text-gray-700 hover:text-blue-600 transition-colors transform hover:scale-110"
              aria-label="Email"
            >
              <Mail size={28} />
            </a>
          </div>

          <div className="animate-bounce">
            <ArrowDown className="text-gray-400" size={32} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
