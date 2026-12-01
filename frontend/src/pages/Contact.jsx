
import React from 'react'

const Contact = () => {

  const emails = [
    'jahnavichowdary180@gmail.com',
    'pavanivankayala169@gmail.com',
    'nishikajain2211@gmail.com'
  ]

  return (
    <div className="px-5 md:px-10 pb-20">

      {/* Contact Heading */}
      <div className="text-2xl pt-2 text-[#707070]">
        <p>
          CONTACT <span className="text-gray-700 font-semibold">US</span>
        </p>
      </div>

      {/* Contact Description */}
      <p className="text-sm text-gray-600 mt-5">
        Have questions or need assistance with your appointments?
        Feel free to contact us through email.
      </p>

      {/* Email Addresses */}
      <div className="flex flex-col items-start gap-4 mt-6">

        {emails.map((email, index) => (
          <a
            key={index}
            href={`mailto:${email}`}
            className="text-primary hover:underline text-sm md:text-base break-all transition-all"
          >
            {email}
          </a>
        ))}

      </div>

    </div>
  )
}

export default Contact
