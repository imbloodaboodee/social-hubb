import React, { PropsWithChildren } from 'react';
import Navbar from '../atoms/navbar';
import MainContentContainer from '../common';

const ChatbotLayout: React.FC<PropsWithChildren> = (props) => {
  const { children } = props;

  return (
    <div className="flex min-h-full w-full flex-col">
      <Navbar />

      <MainContentContainer className="sm:mt-20 mt-36">
        <div className="flex">
          <div className="flex-1 justify-center">
            <div className="w-full flex justify-center">
            </div>

            {children}
            </div>
        </div>
      </MainContentContainer>
    </div>
  );
};

export default ChatbotLayout;
