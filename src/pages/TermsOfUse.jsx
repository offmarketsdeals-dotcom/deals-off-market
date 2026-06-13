import React from 'react';
import { Box, Typography, Container } from '@mui/material';
import Navbar from '../layouts/Navbar';
//g
const TermsOfUse = () => {
  document.title = "Terms of Use & Privacy Policy";
  return (
  <>
    <Navbar />
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Box sx={{ background: '#fff', borderRadius: 2, p: { xs: 2, sm: 4 } }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>Terms of Use & Privacy Policy</Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Privacy</Typography>
        <Typography paragraph>
          By using the Site, you agree to the terms of our Privacy Policy.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>License And Access</Typography>
        <Typography paragraph>
          Subject to your compliance with these Terms, DealsOffMarket grants you a limited, non-exclusive, non-transferable, non-sublicensable license to access and make personal and non-commercial use of the Site and any services provided thereon. This license does not include any resale or commercial use of any Site’s content, any downloading or copying of registration information for the benefit of another merchant, any derivative use of this Site or its content; or any use of robots, data mining, or similar data gathering and extraction tools.
        </Typography>
        <Typography paragraph>
          The Site or any portion of it may not be reproduced, duplicated, copied, sold, resold, visited, or otherwise exploited for any commercial purpose without express written consent of DealsOffMarket. You are not permitted to frame or utilize framing techniques to enclose any trademark, logo, or other proprietary information (including text, images of page layout, or form) of DealsOffMarket and our affiliates without express written consent. All rights not expressly granted to you in these Terms of Use are reserved and retained by DealsOffMarket, its affiliates, licensors, publishers, rights holders or other content providers. Any unauthorized use of the Site or services provided terminates the permission or license to access and use the site.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Site Modification Or Suspension</Typography>
        <Typography paragraph>
          We reserve the right, at any time in our sole discretion, to modify, suspend, or discontinue the Site or any service, content, feature or product offered through the Site, with or without notice. We shall not be liable to any third party for any modification, suspension, or discontinuance of the Site, or any service, content, feature or product offered through the Site.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>TnC: Carrier Liability Clause</Typography>
        <Typography paragraph>
          Carriers are not liable for delayed or undelivered messages.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Intellectual Property</Typography>
        <Typography paragraph>
          This Site and the Content available on the Site are our property or the property of our affiliates and licensors, and are protected by copyright, trademark and other intellectual property rights. Subject to the Terms, we grant you a non-exclusive non-transferable license to use the Site solely for your personal non-commercial use.
        </Typography>
        <Typography paragraph>
          You may not use the Site or the content available on the Site in a manner that constitutes an infringement of our rights or that has not been authorized by us.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Copyright Complaints</Typography>
        <Typography paragraph>
          If you believe your work has been copied in a way that constitutes copyright infringement, please provide the following written information to our copyright agent:
        </Typography>
        <Typography paragraph>
          - An electronic or physical signature of the person authorized to act on behalf of the owner of the copyright interest.<br/>
          - A description of the copyrighted work you claim has been infringed upon.<br/>
          - A description of where the material that you claim is infringing is located on the site.<br/>
          - Your address, telephone number, and email address.<br/>
          - A statement by you that you have a good faith belief that the disputed use is not authorized by the copyright owner, its agent, or the law.<br/>
          - A statement by you, made under penalty of perjury, that the above information in your notice is accurate and that you are the copyright owner or authorized to act on the copyright owner’s behalf.
        </Typography>
        <Typography paragraph>
          DealsOffMarket's Copyright Agent for notice of claims of copyright infringement on DealsOffMarket can be reached at: sales@dealsoffmarket.com, Vine St, Willoughby OH 44094.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Use Restrictions And Registration</Typography>
        <Typography paragraph>
          You may not use or register with the Site if you are under thirteen (13) years of age. However, certain services require you to be eighteen (18) years of age. If you are under 18 years of age, do not use those features of the Site. You agree that the information you provide upon registration will be true, accurate, current and complete. You are solely responsible for keeping your password secure and for any activities on the account. Notify us immediately of any unauthorized use.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Your Comments, Reviews, And Other Content Posted</Typography>
        <Typography paragraph>
          You grant us and our affiliates a royalty-free, perpetual, irrevocable, non-exclusive, unrestricted, fully sub-licensable, worldwide license to use, modify, display, and distribute your posted content in any manner or medium. We are under no obligation to provide credit or compensation. We reserve the right to remove any objectionable content. You may not post any illegal, defamatory, obscene or otherwise harmful content.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Third Party Content</Typography>
        <Typography paragraph>
          We do not warrant or assume responsibility for the actions, offers, or content of third parties who may advertise or link to our site. Review their privacy policies separately.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>SMS / Text Messaging</Typography>
        <Typography paragraph>
          By providing your mobile phone number and checking the applicable consent box, you agree that Deals Off Market may send you SMS text messages — transactional messages (such as account alerts, reminders, and notifications) and/or marketing and promotional messages (such as new off-market deals that match your Buy Box), based on the consent you provide. SMS consent is optional and is not a condition of any purchase or of using the Site. Message frequency may vary, and message and data rates may apply. You may opt out at any time by replying STOP, or reply HELP for assistance. We do not sell, rent, or share your mobile number or SMS opt-in consent with third parties or affiliates for their own marketing purposes; we share it only with the SMS service providers that deliver these messages on our behalf.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Indemnity</Typography>
        <Typography paragraph>
          You agree to indemnify and hold us, our affiliates, officers, and employees harmless for any claims arising out of your access or use of the Site, your violation of these Terms, or infringement by you of any intellectual property rights.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Disclaimer Of Warranties And Limitation Of Liability</Typography>
        <Typography paragraph>
          THIS SITE IS PROVIDED ON AN “AS IS” AND “AS AVAILABLE” BASIS. WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE. WE DO NOT WARRANT THAT THIS SITE, ITS SERVERS, OR EMAIL SENT FROM US ARE FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS. WE WILL NOT BE LIABLE FOR ANY DAMAGES ARISING FROM THE USE OF THIS SITE. SOME STATE LAWS MAY GRANT YOU ADDITIONAL RIGHTS.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Termination</Typography>
        <Typography paragraph>
          We reserve the right to terminate your access at any time without notice. The restrictions on use and disclaimers survive termination.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Disputes, Choice Of Law, And Jurisdiction</Typography>
        <Typography paragraph>
          These Terms are governed by the laws of New York. Disputes will be resolved through confidential arbitration in New York, NY. Claims must be brought within 1 year. Arbitration will be conducted on an individual basis, and not as a class action. DealsOffMarket reserves the right to modify these Terms, but modifications to arbitration requirements will not apply retroactively.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Arbitration</Typography>
        <Typography paragraph>
          Arbitration will be conducted under the prevailing rules of the American Arbitration Association. Awards are binding. If arbitration is not permitted, both parties waive rights to a jury trial and class actions.
        </Typography>

        <Typography variant="h6" fontWeight={600} gutterBottom>Contact Information</Typography>
        <Typography paragraph>
          Please email us at sales@dealsoffmarket.com or write to us at 1907 W State Street #102, Fremont, OH 43420 with any questions or comments about these Terms of Use or Privacy Policy.
        </Typography>
      </Box>
    </Container>
  </>
  );
};

export default TermsOfUse;
