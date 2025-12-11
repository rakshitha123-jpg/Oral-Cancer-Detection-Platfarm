import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Shield, Zap, Award, Users, Target, Activity, ArrowRight, Heart, Cpu, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from './images/1.jpg';
import missionImage from './images/2.jpg';
import feature1Image from './images/3.jpg';
import feature2Image from './images/4.jpg';
import feature3Image from './images/5.webp';
import detailedFeatureImage from './images/8.webp';
import techImage from './images/9.webp';

const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1 }
};

const FeatureCard = ({ icon, title, description, image }) => (
    <motion.div
        variants={cardVariants}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300"
    >
        <img src={image} alt={title} className="w-full h-56 object-cover"/>
        <div className="p-6">
            <div className="flex items-center mb-4">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-4">
                    {icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400">{description}</p>
        </div>
    </motion.div>
);

const Home = () => {
    const fadeIn = (direction = 'up', delay = 0) => ({
        hidden: { opacity: 0, y: direction === 'up' ? 20 : -20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay } }
    });

    const ImagePlaceholder = ({ className }) => (
        <div className={`flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-lg ${className}`}>
            <span className="text-gray-500 dark:text-gray-400">Image Placeholder</span>
        </div>
    );

    return (
        <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200">
            {/* Hero Section */}
            <motion.section
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
                className="relative bg-gradient-to-r from-blue-500 to-purple-600 dark:from-blue-800 dark:to-purple-900 text-white"
            >
                <div className="container mx-auto px-4 py-20 md:py-32 flex flex-col md:flex-row items-center">
                    <div className="md:w-1/2 text-center md:text-left mb-10 md:mb-0">
                        <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }} className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">
                            AI-Powered Oral Cancer Detection
                        </motion.h1>
                        <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4, duration: 0.5 }} className="text-lg md:text-xl mb-8">
                            Harnessing the power of advanced AI to provide early, accurate, and accessible oral cancer screening. Your health, our priority.
                        </motion.p>
                        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, duration: 0.5 }} className="flex justify-center md:justify-start space-x-4">
                            <Link to="/upload" className="bg-white text-blue-600 font-bold py-3 px-6 rounded-full shadow-lg hover:bg-gray-100 transition-colors duration-300">Get Screened</Link>
                            <Link to="/about" className="bg-transparent border-2 border-white text-white font-bold py-3 px-6 rounded-full hover:bg-white hover:text-blue-600 transition-colors duration-300">Learn More</Link>
                        </motion.div>
                    </div>
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, duration: 0.7 }} className="md:w-1/2">
                        <img src={heroImage} alt="AI Interface" className="rounded-lg shadow-2xl mx-auto" />
                    </motion.div>
                </div>
            </motion.section>

            {/* Introduction/Mission Section */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row items-center gap-12">
                        <motion.div initial={{ x: -100, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="md:w-1/2">
                           <img src={missionImage} alt="Doctor and patient" className="rounded-lg shadow-xl" />
                        </motion.div>
                        <motion.div initial={{ x: 100, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="md:w-1/2">
                            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">Our Mission: Early Detection for a Healthier Future</h2>
                            <p className="mb-4">
                                Our platform leverages a state-of-the-art ensemble of deep learning models, including VGG16, ResNet, EfficientNet, and MobileNet, to deliver highly accurate results in seconds.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-gray-50 dark:bg-gray-800">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">Why Choose Our Platform?</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<Zap className="w-8 h-8 text-white" />}
                            title="Instant Analysis"
                            description="Upload your oral image and receive an AI-powered analysis in seconds. No more waiting anxiously for results."
                            image={feature1Image}
                        />
                        <FeatureCard
                            icon={<Shield className="w-8 h-8 text-white" />}
                            title="Secure & Private"
                            description="Your data is encrypted and stored securely. We prioritize your privacy and confidentiality at every step."
                            image={feature2Image}
                        />
                        <FeatureCard
                            icon={<CheckCircle className="w-8 h-8 text-white" />}
                            title="High Accuracy"
                            description="Our model is trained on a vast dataset of curated images, achieving state-of-the-art accuracy in detection."
                            image={feature3Image}
                        />
                    </div>
                </div>
            </section>

            {/* Detailed Feature Section with Image */}
            <section className="py-20 sm:py-28">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">Unparalleled Precision and Speed</h2>
                            <p className="mt-4 text-xl text-gray-600 dark:text-gray-300">
                                Our platform leverages a state-of-the-art ensemble of deep learning models, including VGG16, ResNet, EfficientNet, and MobileNet, to deliver highly accurate results in seconds.
                            </p>
                            <ul className="mt-6 space-y-4">
                                {[
                                    { icon: Zap, text: "Results in under 5 seconds." },
                                    { icon: Shield, text: "End-to-end encryption for full privacy." },
                                    { icon: Heart, text: "98.5% accuracy rate, trusted by professionals." }
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center text-lg">
                                        <item.icon className="w-6 h-6 mr-3 text-blue-500" />
                                        <span className="text-gray-700 dark:text-gray-200">{item.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                         <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
                            <img src={detailedFeatureImage} alt="Detailed Feature" className="rounded-lg shadow-xl" />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="py-20 sm:py-28 bg-gray-50 dark:bg-gray-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-blue-600 dark:text-blue-400 font-semibold tracking-wide uppercase">How It Works</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                            A simple 3-step process
                        </p>
                    </div>

                    <div className="mt-12">
                        <div className="grid grid-cols-1 gap-y-10 gap-x-6 lg:grid-cols-3 lg:gap-x-8">
                            {[
                                { title: '1. Upload Image', description: 'Securely upload an image of the oral lesion through our user-friendly interface.' },
                                { title: '2. AI Analysis', description: 'Our advanced neural network analyzes the image for any signs of abnormalities.' },
                                { title: '3. Get Results', description: 'Receive an instant, detailed report with the likelihood of malignancy.' },
                            ].map((step, i) => (
                                <motion.div key={i} className="text-center" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }}>
                                    <div className="flex items-center justify-center h-16 w-16 rounded-full bg-white dark:bg-gray-700 shadow-lg mx-auto mb-6">
                                        <span className="text-2xl font-bold text-blue-600">{i + 1}</span>
                                    </div>
                                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">{step.title}</h3>
                                    <p className="mt-2 text-base text-gray-600 dark:text-gray-300">{step.description}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
            
            {/* Technology Section */}
            <section className="py-20 sm:py-28">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
                            <img src={techImage} alt="Technology" className="rounded-lg shadow-xl" />
                        </motion.div>
                         <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                            <Cpu className="w-12 h-12 text-blue-600 dark:text-blue-400 mb-4" />
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">Powered by Advanced Technology</h2>
                            <p className="mt-4 text-xl text-gray-600 dark:text-gray-300">
                                Our service is built on a robust backend powered by FastAPI and PyTorch, ensuring high performance and scalability. The frontend is a modern React application, designed for a seamless user experience on any device.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 sm:py-28 bg-gray-50 dark:bg-gray-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white text-center">Trusted by Professionals</h2>
                    <div className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
                        {[
                            { name: "Dr. Emily Carter", quote: "A game-changer for early diagnosis. The accuracy and speed are unparalleled.", role: "Oral Surgeon" },
                            { name: "Roy Williams", quote: "The peace of mind this service gave me is priceless. The process was so simple.", role: "Patient" },
                            { name: "Dr. Alex Chen", quote: "I recommend this to all my colleagues. It's an indispensable tool in my practice.", role: "Dentist" },
                        ].map((testimonial, i) => (
                             <motion.div key={i} className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg" initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                                <div className="flex items-center mb-4">
                                    {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />)}
                                </div>
                                <p className="text-gray-600 dark:text-gray-300 italic">"{testimonial.quote}"</p>
                                <footer className="mt-4">
                                    <p className="text-base font-semibold text-gray-900 dark:text-white">{testimonial.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</p>
                                </footer>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home; 