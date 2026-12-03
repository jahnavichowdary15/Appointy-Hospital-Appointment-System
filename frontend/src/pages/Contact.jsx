import React from 'react';
import { assets } from '../assets/assets';
const Contact = () => {
  const emails = ['jahnavichowdary180@gmail.com', 'pavanivankayala169@gmail.com', 'nishikajain2211@gmail.com'];
  return <main className="px-5 md:px-10 pb-20"><div className="text-2xl pt-8 text-center text-[#707070]">CONTACT <span className="text-gray-700 font-semibold">DOCTORCARE</span></div><p className="text-sm text-gray-600 mt-5 text-center">Need help with hospital information or appointments? Our team is happy to assist.</p><div className="flex flex-col md:flex-row items-center justify-center gap-10 mt-10"><img src={assets.contact_image} alt="Contact DoctorCare" className="w-full max-w-sm rounded-lg"/><div className="flex flex-col gap-5 text-sm md:text-base text-gray-600"><div><h2 className="font-semibold text-gray-800 mb-2">Email Support</h2>{emails.map(email => <a key={email} href={`mailto:${email}`} className="block text-primary hover:underline mb-2 break-all">{email}</a>)}</div><div><h2 className="font-semibold text-gray-800 mb-2">Support Hours</h2><p>Monday – Saturday</p><p>9:00 AM – 6:00 PM</p></div><p className="text-xs text-gray-400 max-w-sm">For emergencies, please contact your local emergency services or visit the nearest hospital.</p></div></div></main>;
};
export default Contact;
