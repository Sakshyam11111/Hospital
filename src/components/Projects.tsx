import { ExternalLink, Github, Figma } from 'lucide-react';

const Projects = () => {
  const projects = [
    {
      title: 'Real-Time Social Platform',
      description:
        'Built a comprehensive chat application using React and Zustand for state management, featuring real-time messaging via Socket.IO, JWT authentication, and support for both group and private chats alongside a social feed. Backend powered by Node.js and MongoDB.',
      tech: ['React', 'Zustand', 'Socket.IO', 'Node.js', 'MongoDB', 'Tailwind', 'DaisyUI'],
      github: 'https://github.com/sakshyamshrestha',
      figma: 'https://figma.com',
      image: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      title: 'Fully Responsive Bank Portal',
      description:
        'Designed and developed a fully responsive banking dashboard featuring AI chatbot support, comprehensive account management, and secure payment flows. Implemented modern UI patterns with Context API for state management and seamless REST API integration.',
      tech: ['React', 'Tailwind CSS', 'Context API', 'REST APIs', 'AI Chatbot'],
      github: 'https://github.com/sakshyamshrestha',
      figma: 'https://figma.com',
      image: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      title: 'UI Component Library',
      description:
        'Created a comprehensive collection of reusable React components with Tailwind CSS. Features include customizable themes, responsive design patterns, and extensive documentation. Used across multiple projects to maintain consistency.',
      tech: ['React', 'TypeScript', 'Tailwind CSS', 'Storybook'],
      github: 'https://github.com/sakshyamshrestha',
      image: 'https://images.pexels.com/photos/326503/pexels-photo-326503.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      title: '3D Interactive Portfolio',
      description:
        'Currently developing an immersive 3D portfolio experience using Three.js. Features interactive 3D models, smooth animations, and an innovative approach to showcasing projects in a unique spatial environment.',
      tech: ['React', 'Three.js', 'WebGL', 'Tailwind CSS'],
      github: 'https://github.com/sakshyamshrestha',
      image: 'https://images.pexels.com/photos/1089438/pexels-photo-1089438.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
  ];

  return (
    <section id="projects" className="py-20 bg-gray-50">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Featured Projects</h2>
          <div className="h-1 w-20 bg-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Here are some of my recent projects showcasing my skills in React, Tailwind CSS, and
            modern web technologies
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <div
              key={index}
              className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>

              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{project.title}</h3>
                <p className="text-gray-600 mb-4 leading-relaxed">{project.description}</p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tech.map((tech, techIndex) => (
                    <span
                      key={techIndex}
                      className="px-3 py-1 bg-blue-50 text-blue-600 text-sm rounded-full font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex gap-4">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors font-medium"
                  >
                    <Github size={20} />
                    Code
                  </a>
                  {project.figma && (
                    <a
                      href={project.figma}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors font-medium"
                    >
                      <Figma size={20} />
                      Design
                    </a>
                  )}
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors font-medium ml-auto"
                  >
                    <ExternalLink size={20} />
                    Live Demo
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <a
            href="https://github.com/sakshyamshrestha"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-300 hover:shadow-lg font-medium"
          >
            <Github size={20} />
            View More on GitHub (30+ Repositories)
          </a>
        </div>
      </div>
    </section>
  );
};

export default Projects;
