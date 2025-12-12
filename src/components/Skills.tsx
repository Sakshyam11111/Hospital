import { Code2, Server, Package, Palette } from 'lucide-react';

const Skills = () => {
  const skillCategories = [
    {
      title: 'Frontend',
      icon: <Code2 className="text-blue-600" size={32} />,
      skills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Tailwind CSS', 'Three.js'],
      color: 'from-blue-50 to-blue-100',
    },
    {
      title: 'Backend & APIs',
      icon: <Server className="text-green-600" size={32} />,
      skills: ['Next.js', 'Node.js', 'Socket.io', 'Zustand', 'JWT', 'PHP', 'SQL'],
      color: 'from-green-50 to-green-100',
    },
    {
      title: 'DevOps & Tools',
      icon: <Package className="text-orange-600" size={32} />,
      skills: ['Git', 'GitHub', 'GitLab', 'Netlify', 'Vercel', 'Docker'],
      color: 'from-orange-50 to-orange-100',
    },
    {
      title: 'Design/UI',
      icon: <Palette className="text-pink-600" size={32} />,
      skills: ['Figma', 'Adobe Photoshop', 'UI/UX Design', 'Prototyping'],
      color: 'from-pink-50 to-pink-100',
    },
  ];

  return (
    <section id="skills" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Technical Skills</h2>
          <div className="h-1 w-20 bg-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            A comprehensive toolkit of modern technologies and frameworks
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {skillCategories.map((category, index) => (
            <div
              key={index}
              className={`p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br ${category.color}`}
            >
              <div className="mb-4">{category.icon}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">{category.title}</h3>
              <ul className="space-y-2">
                {category.skills.map((skill, skillIndex) => (
                  <li
                    key={skillIndex}
                    className="text-gray-700 font-medium flex items-center gap-2"
                  >
                    <span className="w-2 h-2 bg-gray-900 rounded-full"></span>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-gray-50 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Achievements & Highlights
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="text-3xl font-bold text-blue-600 mb-2">40+</div>
              <p className="text-gray-700">
                Open-source projects built and shared on GitHub, showcasing commitment to
                collaboration and innovation
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="text-3xl font-bold text-blue-600 mb-2">10+</div>
              <p className="text-gray-700">
                UI/UX prototypes designed in Figma, emphasizing user-centered design principles
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="text-3xl font-bold text-blue-600 mb-2">Active</div>
              <p className="text-gray-700">
                Regularly engaged on LinkedIn and GitHub, sharing projects and insights with the
                developer community
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="text-3xl font-bold text-blue-600 mb-2">Certified</div>
              <p className="text-gray-700">
                Completed comprehensive React.js course, solidifying expertise in modern web
                development
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="text-3xl font-bold text-blue-600 mb-2">Competitive</div>
              <p className="text-gray-700">
                Participated in the Dev Rumble competition, demonstrating skills in a competitive
                environment
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="text-3xl font-bold text-blue-600 mb-2">Learning</div>
              <p className="text-gray-700">
                Currently exploring Three.js to create interactive 3D frontend experiences
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
