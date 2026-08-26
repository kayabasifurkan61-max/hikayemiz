import React, { useEffect } from 'react';
import { useSiteData } from '../context/SiteDataContext';

export const CustomCode: React.FC = () => {
  const { data } = useSiteData();
  const code = data.customCode || { css: '', js: '', html: '' };


  useEffect(() => {
    if (code.css) {
      const style = document.createElement('style');
      style.innerHTML = code.css;
      document.head.appendChild(style);
      return () => {
        document.head.removeChild(style);
      };
    }
  }, [code.css]);

  useEffect(() => {
    if (code.js) {
      const script = document.createElement('script');
      script.innerHTML = code.js;
      document.body.appendChild(script);
      return () => {
        document.body.removeChild(script);
      };
    }
  }, [code.js]);

  return code.html ? <div dangerouslySetInnerHTML={{ __html: code.html }} /> : null;
};
