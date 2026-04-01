import React from 'react';
import { Spin } from 'antd';

const Spinner = ({ size = 'large', fullScreen = false }) => {
  const spinner = <Spin size={size} />;

  if (fullScreen) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Spinner;