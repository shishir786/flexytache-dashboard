/* eslint-disable react/prop-types */

import { Link } from "react-router-dom";

function PageHeading({ title }) {
  return (
    <div className="flex !items-center  justify-between">
      <h1 className="font-semibold mt-4 text-2xl flex items-center justify-start gap-2">
        {title}
      </h1>
    </div>
  );
}

export default PageHeading;
