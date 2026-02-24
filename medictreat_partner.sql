-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 13, 2026 at 01:43 PM
-- Server version: 10.4.27-MariaDB
-- PHP Version: 8.1.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `medictreat_partner`
--

-- --------------------------------------------------------

--
-- Table structure for table `member`
--

CREATE TABLE `member` (
  `id` int(11) NOT NULL,
  `fullname` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobilenumber` varchar(130) NOT NULL,
  `organization_name` varchar(300) NOT NULL,
  `password` varchar(400) NOT NULL,
  `profilepicture` varchar(255) DEFAULT NULL,
  `location` varchar(300) NOT NULL,
  `status` int(11) NOT NULL,
  `date_created` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `member`
--

INSERT INTO `member` (`id`, `fullname`, `email`, `mobilenumber`, `organization_name`, `password`, `profilepicture`, `location`, `status`, `date_created`) VALUES
(1, 'Luke David', 'lukedavid@gmail.com', '08077889900', 'Golden Health', '$argon2id$v=19$m=65536,t=4,p=1$QllaYkRJdElUS0tubXVxMQ$kUaX6js9PDhGCtnYlPWRTCP9b9oHLckQIGi8xm1Y26g', NULL, 'Akute', 1, '2025-02-28 09:43:56'),
(2, 'John Doe', 'johndoe@gmail.com', '08077889012', 'Medic Treat', '$argon2id$v=19$m=65536,t=4,p=1$ZWRlQkpQQ1NIdlpwNzk1SQ$P7Vkxn4prtmvA2wGL+4Xo8RS2zoo23VM2TBXXMAmV/8', '1741350165_LOGO_page-0001.jpg', 'Ota', 1, '2025-03-07 13:22:45');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `member`
--
ALTER TABLE `member`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `member`
--
ALTER TABLE `member`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
