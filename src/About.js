import React from 'react';
import { motion } from 'framer-motion';
import { Users, Target, Award, GitCommit, Users2, FlaskConical, Rocket } from 'lucide-react';
import team1 from './images/5.webp';
import team2 from './images/7.webp';
import team3 from './images/8.jpg';

const About = () => {
    const ImagePlaceholder = ({ className }) => (
        <div className={`flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-lg ${className}`}>
            <span className="text-gray-500 dark:text-gray-400">Image</span>
        </div>
    );

    return (
        <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="text-center mb-20"
                >
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                        Our Mission to Save Lives
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                        We are a passionate team of innovators, medical professionals, and technologists dedicated to leveraging AI for early oral cancer detection.
                    </p>
                </motion.div>

                {/* Core Values Section */}
                <div className="grid md:grid-cols-3 gap-10 mb-24 text-center">
                    {[
                        { icon: <Users className="w-12 h-12 mx-auto text-blue-600 mb-4" />, title: "Our Team", description: "A synergy of AI researchers, seasoned medical experts, and dedicated software engineers." },
                        { icon: <Target className="w-12 h-12 mx-auto text-purple-600 mb-4" />, title: "Our Mission", description: "To empower individuals and healthcare providers with cutting-edge tools for early detection." },
                        { icon: <Award className="w-12 h-12 mx-auto text-indigo-600 mb-4" />, title: "Our Achievements", description: "Recognized by leading health-tech organizations and featured in AI conferences globally." }
                    ].map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.5 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="bg-gray-50 dark:bg-gray-800/50 p-8 rounded-2xl shadow-sm hover:shadow-xl dark:hover:shadow-blue-900/40 transform hover:-translate-y-2 transition-all duration-300"
                        >
                            {item.icon}
                            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{item.title}</h3>
                            <p className="text-gray-600 dark:text-gray-300">{item.description}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Timeline Section */}
                <div className="mb-24">
                    <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-16">Our Journey</h2>
                    <div className="relative max-w-2xl mx-auto">
                        <div className="absolute left-1/2 -translate-x-1/2 h-full w-1 bg-blue-200 dark:bg-gray-700 rounded-full"></div>
                        {[
                            { icon: <FlaskConical />, date: "2022", title: "Project Inception", description: "The idea was born. Initial research and assembly of the core team." },
                            { icon: <GitCommit />, date: "2023", title: "Model Development", description: "First prototype of our AI model was developed and started showing promising results." },
                            { icon: <Rocket />, date: "2024", title: "Public Launch", description: "The platform launched to the public, reaching its first 1,000 users in a month." },
                            { icon: <Users2 />, date: "Future", title: "Global Expansion", description: "We aim to expand our services globally and partner with healthcare systems worldwide." }
                        ].map((event, index) => (
                             <motion.div
                                key={index}
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true, amount: 0.5 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="mb-12 flex items-center w-full"
                            >
                                <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                                    <p className="text-blue-600 dark:text-blue-400 font-bold mb-1">{event.date}</p>
                                    <h4 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{event.title}</h4>
                                    <p className="text-gray-600 dark:text-gray-300">{event.description}</p>
                                </div>
                                 <div className="absolute left-1/2 -translate-x-1/2">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.5, delay: 0.4 }}
                                        className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg"
                                     >
                                        {React.cloneElement(event.icon, { className: "w-8 h-8" })}
                                    </motion.div>
                                </div>
                                <div className={`w-1/2 ${index % 2 === 0 ? 'pl-8 text-left' : 'pr-8 text-right'}`}></div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Team Section */}
                <div>
                    <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-16">Meet Our Team</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                        {[
                            { name: "Dr. Alisha Sharma", role: "Lead AI Researcher", image: team1 },
                            { name: "David Chen", role: "Chief Medical Officer", image: team2 },
                            { name: "Maria Rodriguez", role: "Lead Frontend Engineer", image: team3 }
                        ].map((member, i) => (
                            <motion.div
                                key={i}
                                className="text-center"
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <img src={member.image} alt={member.name} className="w-40 h-40 rounded-full mx-auto mb-4 object-cover" />
                                <h3 className="text-xl font-bold text-gray-800 dark:text-white">{member.name}</h3>
                                <p className="text-blue-600 dark:text-blue-400">{member.role}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About; 