
import React from 'react';

const Footer = () => {
  return (
    <div className="px-6 md:px-10">

      <div className="flex flex-col md:flex-row items-start gap-6 my-10 mt-24 text-sm">

        {/* DoctorCare Logo */}
        <div className="flex-shrink-0 text-2xl font-bold text-primary">
          ✚ DoctorCare
        </div>

        {/* DoctorCare Description */}
        <div className="text-gray-600 leading-6 md:max-w-[75%]">

          <p className="font-semibold text-gray-800 mb-2">
            DoctorCare – Healthcare and Hospital Discovery
          </p>

          <p>
            Find hospitals across India and book appointments with
            trusted doctors—from routine check-ups to specialist
            care—in just a few clicks. Our smart reminders keep
            appointments on track, while real-time updates ensure
            seamless coordination. Designed for modern healthcare,
            we save time for both patients and providers.
          </p>

        </div>

      </div>

    </div>
  );
};

export default Footer;
