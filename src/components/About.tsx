import { Briefcase, Code2, GraduationCap, Award } from 'lucide-react';

const About = () => {
  const highlights = [
    {
      icon: <Code2 className="text-blue-600" size={24} />,
      title: '40+ Projects',
      description: 'Built and shared open-source projects on GitHub',
    },
    {
      icon: <Briefcase className="text-blue-600" size={24} />,
      title: 'Real Experience',
      description: 'Software Engineer Intern at CAS Total Solutions',
    },
    {
      icon: <Award className="text-blue-600" size={24} />,
      title: '10+ UI/UX Designs',
      description: 'Professional prototypes in Figma',
    },
    {
      icon: <GraduationCap className="text-blue-600" size={24} />,
      title: 'Continuous Learning',
      description: 'Currently exploring Three.js for 3D experiences',
    },
  ];

  return (
    <section id="about" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">About Me</h2>
          <div className="h-1 w-20 bg-blue-600 mx-auto"></div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div className="flex justify-center">
            <div className="w-80 h-80 bg-gradient-to-br from-blue-100 to-gray-100 rounded-2xl shadow-xl flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">👨‍💻</div>
                <p className="text-gray-600 font-medium">UI/UX Designer</p>
                <p className="text-gray-600 font-medium">& Developer</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
              Hi, I'm Sakshyam Shrestha
            </h3>
            <div className="space-y-4 text-gray-700 text-lg leading-relaxed">
              <p>
                I am a passionate UI/UX designer with 40+ personal projects utilizing React and
                Tailwind CSS, complemented by real-world internship experience.
              </p>
              <p>
                I excel at creating responsive user interfaces and enhancing user experiences by
                leveraging my skills in state management using Zustand and the Context API, as well
                as integrating REST APIs.
              </p>
              <p>
                Currently, I am exploring Three.js to design interactive and immersive 3D
                experiences, further expanding my creative toolkit.
              </p>
              <p className="font-medium text-blue-600">
                I am actively seeking a junior UI/UX designer role or internship where I can grow,
                learn, and contribute to meaningful products.
              </p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {highlights.map((item, index) => (
            <div
              key={index}
              className="p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-all duration-300 hover:-translate-y-2 border border-gray-100"
            >
              <div className="mb-4">{item.icon}</div>
              <h4 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h4>
              <p className="text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 bg-gradient-to-r from-blue-50 to-gray-50 rounded-2xl">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Experience</h3>
          <div className="border-l-4 border-blue-600 pl-6">
            <h4 className="text-xl font-bold text-gray-900">Software Engineer Intern</h4>
            <p className="text-blue-600 font-medium mb-2">CAS Total Solutions, Kathmandu</p>
            <ul className="space-y-2 text-gray-700">
              <li>
                • Developed full-stack banking projects using React and a low-code backend
                framework
              </li>
              <li>
                • Collaborated with cross-functional teams to improve performance, security, and
                usability
              </li>
              <li>
                • Gained hands-on experience with APIs, deployment workflows, and database
                management
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
