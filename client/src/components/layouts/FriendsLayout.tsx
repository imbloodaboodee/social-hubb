import React, { PropsWithChildren } from 'react';
import Navbar from '../atoms/navbar';
import MainContentContainer from '../common';
import LeftSidebar from '../organisms/newsfeed/LeftSidebar';

const FriendsLayout: React.FC<PropsWithChildren> = (props) => {
  const { children } = props;

  return (
    <div className="flex min-h-full w-full flex-col bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white">
      <Navbar />

      <MainContentContainer className="mt-36 sm:mt-20">
        <div className="flex">
          <LeftSidebar className="mx-2 max-lg:hidden" />
          <div className="flex-1 justify-center">{children}</div>
        </div>
      </MainContentContainer>
    </div>
  );
};

export default FriendsLayout;
