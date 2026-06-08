import { Assignment } from "../types";

// Import generated academic diagrams & tables
import ieltsP2T1A5 from "../assets/images/ielts_p2_t1_a5_1780303278275.png";
import ieltsP2T1A6 from "../assets/images/ielts_p2_t1_a6_1780303300587.png";
import ieltsP2T1A7 from "../assets/images/ielts_p2_t1_a7_1780303316240.png";
import ieltsP3T1A4 from "../assets/images/ielts_p3_t1_a4_1780303335133.png";
import ieltsP3T1A5 from "../assets/images/ielts_p3_t1_a5_1780303348603.png";
import ieltsP3T1A6 from "../assets/images/ielts_p3_t1_a6_1780303368463.png";

// --- PHASE 1 DEFAULT SEEDS (NTQPB2) ---
export const PHASE_1_ASSIGNMENTS: Omit<Assignment, "classCode">[] = [
  {
    id: "phase1-grammar-writing-assignment1",
    title: "Phase 1 - Grammar & Writing - Assignment 1",
    category: "Grammar & Writing",
    prompt: `**Assignment 1: Grammar & Writing**

**Bài 1: Sắp xếp các từ sau thành câu đúng cấu trúc S-V-O. Bạn phải tự chia động từ ở thì Hiện tại đơn cho phù hợp với chủ ngữ.**

1. every day / social media / use / My sister / for five hours .
==> ............................................................................

2. not / a balanced diet / maintain / Most people / nowadays .
==> ............................................................................

3. on the weekends / time / with / spend / their friends / They .
==> ............................................................................

4. in / the sun / the West / set . (Lưu ý: Đây là một sự thật hiển nhiên )
==> ............................................................................

5. during / short breaks / take / the day / My father .
==> ............................................................................


**Bài 2: Dịch các câu sau sang tiếng Anh. Hãy chú ý chia động từ (s/es), sử dụng đúng cấu trúc S-V-O và đảm bảo câu có dấu chấm kết thúc.**

1. Anh trai của tôi thường xuyên thức khuya vào ban đêm để chơi trò chơi điện tử và xem phim.
==> ............................................................................

2. Việc sử dụng điện thoại quá nhiều làm cho nhiều người cảm thấy mệt mỏi sau một ngày làm việc dài.
==> ............................................................................

3. Những thói quen không lành mạnh như ăn thức ăn nhanh gây ra nhiều vấn đề về sức khỏe cho trẻ em.
==> ............................................................................

4. Chúng tôi cố gắng cân bằng giữa công việc và cuộc sống cá nhân bằng cách tập thể dục mỗi buổi sáng.
==> ............................................................................

5. Một phong cách sống tối giản giúp chúng ta tập trung nhiều hơn vào những điều quan trọng trong cuộc sống.
==> ............................................................................`,
    minWords: 30,
    maxWords: 150,
    suggestedTime: 30,
    grammarTasks: {
      type: "fill_in",
      sections: [
        {
          title: "Bài 1: Sắp xếp các từ sau thành câu đúng cấu trúc S-V-O",
          subtitle: "Bạn phải tự chia động từ ở thì Hiện tại đơn cho phù hợp với chủ ngữ.",
          questions: [
            { id: "b1_q1", label: "1. every day / social media / use / My sister / for five hours .", placeholder: "Nhập câu trả lời của bạn..." , type: "input" },
            { id: "b1_q2", label: "2. not / a balanced diet / maintain / Most people / nowadays .", placeholder: "Nhập câu trả lời của bạn...", type: "input" },
            { id: "b1_q3", label: "3. on the weekends / time / with / spend / their friends / They .", placeholder: "Nhập câu trả lời của bạn...", type: "input" },
            { id: "b1_q4", label: "4. in / the sun / the West / set . (Lưu ý: Đây là một sự thật hiển nhiên)", placeholder: "Nhập câu trả lời của bạn...", type: "input" },
            { id: "b1_q5", label: "5. during / short breaks / take / the day / My father .", placeholder: "Nhập câu trả lời của bạn...", type: "input" }
          ]
        },
        {
          title: "Bài 2: Dịch các câu sau sang tiếng Anh",
          subtitle: "Hãy chú ý chia động từ (s/es), sử dụng đúng cấu trúc S-V-O và đảm bảo câu có dấu chấm kết thúc.",
          questions: [
            { id: "b2_q1", label: "1. Anh trai của tôi thường xuyên thức khuya vào ban đêm để chơi trò chơi điện tử và xem phim.", placeholder: "Nhập câu trả lời dịch...", type: "input" },
            { id: "b2_q2", label: "2. Việc sử dụng điện thoại quá nhiều làm cho nhiều người cảm thấy mệt mỏi sau một ngày làm việc dài.", placeholder: "Nhập câu trả lời dịch...", type: "input" },
            { id: "b2_q3", label: "3. Những thói quen không lành mạnh như ăn thức ăn nhanh gây ra nhiều vấn đề về sức khỏe cho trẻ em.", placeholder: "Nhập câu trả lời dịch...", type: "input" },
            { id: "b2_q4", label: "4. Chúng tôi cố gắng cân bằng giữa công việc và cuộc sống cá nhân bằng cách tập thể dục mỗi buổi sáng.", placeholder: "Nhập câu trả lời dịch...", type: "input" },
            { id: "b2_q5", label: "5. Một phong cách sống tối giản giúp chúng ta tập trung nhiều hơn vào những điều quan trọng trong cuộc sống.", placeholder: "Nhập câu trả lời dịch...", type: "input" }
          ]
        }
      ]
    }
  },
  {
    id: "phase1-grammar-writing-assignment2",
    title: "Phase 1 - Grammar & Writing - Assignment 2",
    category: "Grammar & Writing",
    prompt: `**Assignment 2: Grammar & Writing**

**Bài 1: Chọn từ đúng trong ngoặc để hoàn thành các câu sau**

1. I walked slowly into a (quiet / quietly) room to read my book.
==> ............................................................................

2. During the day, the shopping mall is always very (crowd / crowded) with people.
==> ............................................................................

3. This new sofa is much more (comfortable / comfortably) than the old wooden chair.
==> ............................................................................

4. The local library is not as (lively / livelier) as the city center.
==> ............................................................................

5. She sat down and looked around the unfamiliar area (careful / carefully).
==> ............................................................................


**Bài 2: Hoàn thiện các câu sau theo yêu cầu trong ngoặc để đảm bảo đúng ngữ pháp và ngữ nghĩa**

1. The city is more crowded than this quiet neighbourhood. (Viết lại câu bắt đầu bằng từ gợi ý sao cho nghĩa không đổi)
==> The quiet neighborhood is not as ..............................................................

2. My current office is nicer than I expected. (Viết lại câu sử dụng cấu trúc so sánh bằng dạng phủ định "not as... as" với tính từ "bad")
==> My current office is not as ...................................................................

3. I sat on the chair. (Nâng cấp câu bằng cách chèn thêm hai từ cho sẵn vào vị trí đúng: soft, comfortably)
==> ............................................................................

4. She spoke to the teacher. (Nâng cấp câu bằng cách chèn thêm hai từ cho sẵn vào vị trí đúng: nervously, quiet)
==> ............................................................................

5. I walked into the garden. (Nâng cấp câu bằng cách chèn thêm một tính từ và một trạng từ tự chọn để mô tả hành động và nơi chốn)
==> ............................................................................


**Bài 3: Viết một đoạn văn hoàn chỉnh theo chủ đề phía dưới**

**Topic:** Write a short paragraph (60 - 80 words) to describe a place you recently visited (e.g., a coffee shop, a park, a library, or a friend's house) and how you felt there.

**Yêu cầu bắt buộc:**
- Bài viết phải sử dụng ít nhất: 1 cấu trúc so sánh (hơn hoặc bằng), 2 tính từ mô tả nơi chốn/cảm xúc, và 2 trạng từ chỉ cách thức.
- Học sinh tự viết thành đoạn văn hoàn chỉnh dựa trên khung logic (Model Structure) đã học:
[Giới thiệu nơi chốn ==> Mô tả không khí và cảm xúc khi đến ==> Mô tả hành động cụ thể tại đó ==> So sánh nơi này với một nơi khác ==> Cảm xúc tổng kết]`,
    minWords: 60,
    maxWords: 120,
    suggestedTime: 40,
    grammarTasks: {
      type: "mixed_paragraph",
      sections: [
        {
          title: "Bài 1: Chọn từ đúng trong ngoặc để hoàn thành các câu sau",
          questions: [
            { id: "b1_q1", label: "1. I walked slowly into a (quiet / quietly) room to read my book.", placeholder: "Nhập câu hoàn chỉnh hoặc từ lựa chọn...", type: "input" },
            { id: "b1_q2", label: "2. During the day, the shopping mall is always very (crowd / crowded) with people.", placeholder: "Nhập câu hoàn chỉnh hoặc từ lựa chọn...", type: "input" },
            { id: "b1_q3", label: "3. This new sofa is much more (comfortable / comfortably) than the old wooden chair.", placeholder: "Nhập câu hoàn chỉnh hoặc từ lựa chọn...", type: "input" },
            { id: "b1_q4", label: "4. The local library is not as (lively / livelier) as the city center.", placeholder: "Nhập câu hoàn chỉnh hoặc từ lựa chọn...", type: "input" },
            { id: "b1_q5", label: "5. She sat down and looked around the unfamiliar area (careful / carefully).", placeholder: "Nhập câu hoàn chỉnh hoặc từ lựa chọn...", type: "input" }
          ]
        },
        {
          title: "Bài 2: Hoàn thiện các câu sau theo yêu cầu trong ngoặc để đảm bảo đúng ngữ pháp và ngữ nghĩa",
          questions: [
            { id: "b2_q1", label: "1. The city is more crowded than this quiet neighbourhood. (Viết lại câu bắt đầu bằng từ gợi ý sao cho nghĩa không đổi)", placeholder: "The quiet neighborhood is not as...", type: "input" },
            { id: "b2_q2", label: "2. My current office is nicer than I expected. (Viết lại câu sử dụng cấu trúc so sánh bằng dạng phủ định \"not as... as\" với tính từ \"bad\")", placeholder: "My current office is not as...", type: "input" },
            { id: "b2_q3", label: "3. I sat on the chair. (Nâng cấp câu bằng cách chèn thêm hai từ cho sẵn vào vị trí đúng: soft, comfortably)", placeholder: "Nhập câu sau khi nâng cấp...", type: "input" },
            { id: "b2_q4", label: "4. She spoke to the teacher. (Nâng cấp câu bằng cách chèn thêm hai từ cho sẵn vào vị trí đúng: nervously, quiet)", placeholder: "Nhập câu sau khi nâng cấp...", type: "input" },
            { id: "b2_q5", label: "5. I walked into the garden. (Nâng cấp câu bằng cách chèn thêm một tính từ và một trạng từ tự chọn để mô tả hành động và nơi chốn)", placeholder: "Nhập câu sau khi nâng cấp...", type: "input" }
          ]
        },
        {
          title: "Bài 3: Viết một đoạn văn hoàn chỉnh theo chủ đề phía dưới",
          subtitle: "Topic: Write a short paragraph (60 - 80 words) to describe a place you recently visited (e.g., a coffee shop, a park, a library, or a friend's house) and how you felt there.",
          questions: [
            { id: "b3_paragraph", label: "✍️ Viết đoạn văn của bạn tại ô trống dưới đây (Yêu cầu độ dài 60-80 từ):", placeholder: "Bắt đầu viết đoạn văn mô tả của bạn tại đây...", type: "textarea" }
          ]
        }
      ]
    }
  },
  {
    id: "phase1-grammar-writing-assignment3",
    title: "Phase 1 - Grammar & Writing - Assignment 3",
    category: "Grammar & Writing",
    prompt: `**Assignment 3: Grammar & Writing**

**Bài 1: Mỗi câu dưới đây chứa MỘT lỗi sai về ngữ pháp. Hãy viết lại 1 câu mới và sửa lại lỗi đó sao cho đúng.**

1. Modern society is shaped by people which develop new products for the technology field.
==> ............................................................................

2. There are many fast-growing places who young professionals can find good jobs.
==> ............................................................................

3. We need to support young workers who ideas are creative and mindset is flexible.
==> ............................................................................

4. A city where attracts international companies usually offers competitive salaries.
==> ............................................................................

5. I believe people whose attitude is positive will succeed in environments who innovation is encouraged.
==> ............................................................................


**Bài 2: Hãy điền một đại từ quan hệ thích hợp (who, which, where, whose, hoặc that) vào mỗi chỗ trống để hoàn thành đoạn văn ngắn dưới đây.**

Today, many young professionals (1) ........................ have strong professional skills prefer to live in big cities. They look for places (2) ........................ career growth is possible and salaries are competitive. One example is a city (3) ........................ attracts international companies and manages large business projects. This environment supports young workers (4) ........................ work ethic is strong and mindset is flexible. I believe that an individual (5) ........................ works hard in a rapidly developing city will always succeed.


**Bài 3: Hãy hoàn thành bài viết độc lập dưới đây theo chủ đề và cấu trúc yêu cầu.**

**Topic:** Write a short paragraph (60 - 80 words) about the roles of people and places in modern society.

**Yêu cầu bắt buộc:**
- Học sinh tự viết thành một đoạn văn hoàn chỉnh gồm đúng 5 câu, sử dụng ít nhất 3 cụm từ vựng đã học về chủ đề People & Places.
- Mỗi câu trong đoạn văn bắt buộc phải chứa ít nhất 1 mệnh đề quan hệ xác định (không dùng dấu phẩy).
- Bài viết phải tuân thủ cấu trúc đã được học trên lớp. [Câu chủ đề => Con người => Nơi chốn => Ví dụ => Kết luận]`,
    minWords: 60,
    maxWords: 120,
    suggestedTime: 40,
    grammarTasks: {
      type: "mixed_paragraph",
      sections: [
        {
          title: "Bài 1: Sửa lỗi sai ngữ pháp và viết lại câu đúng hoàn chỉnh",
          questions: [
            { id: "b1_q1", label: "1. Modern society is shaped by people which develop new products for the technology field.", placeholder: "Nhập câu trả lời đúng sau khi sửa...", type: "input" },
            { id: "b1_q2", label: "2. There are many fast-growing places who young professionals can find good jobs.", placeholder: "Nhập câu trả lời đúng sau khi sửa...", type: "input" },
            { id: "b1_q3", label: "3. We need to support young workers who ideas are creative and mindset is flexible.", placeholder: "Nhập câu trả lời đúng sau khi sửa...", type: "input" },
            { id: "b1_q4", label: "4. A city where attracts international companies usually offers competitive salaries.", placeholder: "Nhập câu trả lời đúng sau khi sửa...", type: "input" },
            { id: "b1_q5", label: "5. I believe people whose attitude is positive will succeed in environments who innovation is encouraged.", placeholder: "Nhập câu trả lời đúng sau khi sửa...", type: "input" }
          ]
        },
        {
          title: "Bài 2: Hãy điền một đại từ quan hệ thích hợp (who, which, where, whose, hoặc that) vào chỗ trống",
          questions: [
            { id: "b2_q1", label: "(1) Today, many young professionals (1) ... have strong professional skills prefer to live...", placeholder: "Đại từ quan hệ câu (1)...", type: "input" },
            { id: "b2_q2", label: "(2) They look for places (2) ... career growth is possible and salaries are competitive...", placeholder: "Đại từ quan hệ câu (2)...", type: "input" },
            { id: "b2_q3", label: "(3) One example is a city (3) ... attracts international companies and manages...", placeholder: "Đại từ quan hệ câu (3)...", type: "input" },
            { id: "b2_q4", label: "(4) This environment supports young workers (4) ... work ethic is strong...", placeholder: "Đại từ quan hệ câu (4)...", type: "input" },
            { id: "b2_q5", label: "(5) I believe that an individual (5) ... works hard in a rapidly developing city...", placeholder: "Đại từ quan hệ câu (5)...", type: "input" }
          ]
        },
        {
          title: "Bài 3: Hãy hoàn thành bài viết độc lập dưới đây",
          subtitle: "Topic: Write a short paragraph (60 - 80 words) about the roles of people and places in modern society.",
          questions: [
            { id: "b3_paragraph", label: "✍️ Viết đoạn văn của bạn tại đây (Yêu cầu độ dài 60-80 từ, sử dụng mệnh đề quan hệ xác định):", placeholder: "Bắt đầu viết đoạn văn của bạn tại đây...", type: "textarea" }
          ]
        }
      ]
    }
  },
  {
    id: "phase1-grammar-writing-assignment4",
    title: "Phase 1 - Grammar & Writing - Assignment 4",
    category: "Grammar & Writing",
    prompt: `**Assignment 4: Grammar and Writing**

**Bài 1: Hãy ghép một vế câu điều kiện ở cột bên trái (1-5) với một vế kết quả phù hợp ở cột bên phải (A-E) để tạo thành một câu hoàn chỉnh.**

1. If poor families face severe financial difficulties,      | A. the growing gap between rich and poor will widen.
2. If the government provides free or low-cost education,    | B. they always struggle to find stable jobs in the city.
3. If we don't introduce fair economic policies soon,        | C. more children in rural areas will have better careers.
4. If local authorities invest heavily in infrastructure,    | D. social discrimination against minorities will decrease.
5. If we successfully raise public awareness about equality, | E. poor living conditions in urban areas always improve.

==> Trả lời cột ghép:
1 - ....
2 - ....
3 - ....
4 - ....
5 - ....


**Bài 2: Dựa trên chuỗi tư duy logic cho sẵn (màu xanh), hãy sắp xếp các từ/cụm từ bị xáo trộn thành một câu điều kiện hoàn chỉnh (chú ý viết hoa và dấu câu đúng vị trí)**

1. Thiếu kỹ năng thực tế → Thất nghiệp tăng (Sự thật luôn đúng)
/ practical skills / if / have / rising unemployment rates / individuals / a lack of / happen / . /
==> ............................................................................

2. Nâng cao nhận thức cộng đồng → Định kiến xã hội sẽ giảm (Kết quả tương lai)
/ social discrimination / we / if / will decrease / raise / public awareness / , / . /
==> ............................................................................

3. Chi phí sinh hoạt cao → Chất lượng cuộc sống thấp (Sự thật luôn đúng)
/ face / if / a lower quality of life / cities / high living costs / citizens / , / always / . /
==> ............................................................................

4. Không giới thiệu chính sách kinh tế công bằng → Khoảng cách giàu nghèo sẽ rộng ra (Kết quả tương lai)
/ between rich and poor / grow / fair economic policies / we / if / don't introduce / , / the gap / will / . /
==> ............................................................................

5. Cung cấp nhà ở giá rẻ → Điều kiện sống ở đô thị sẽ tốt lên (Kết quả tương lai)
/ local authorities / the situation / affordable housing / if / develop / , / will improve / significantly / . /
==> ............................................................................


**Bài 3: Hãy hoàn thành bài viết độc lập dưới đây theo chủ đề và cấu trúc yêu cầu.**

**Topic:** Write a short paragraph (60 - 80 words) to discuss a serious social issue in modern society and suggest solutions for it.

**Yêu cầu bắt buộc:**
- Học sinh tự viết thành một đoạn văn hoàn chỉnh gồm đúng 5 câu, sử dụng các cụm từ vựng đã học về chủ đề Social Issues.
- Bài viết bắt buộc phải chứa ít nhất 2 câu điều kiện (Loại 0 hoặc Loại 1).
- Mạch logic của đoạn văn phải tuân thủ nghiêm ngặt theo Khung cấu trúc (Model Frame) đã học trên lớp [Topic sentence – Explanation – Consequence – Solution – Result]`,
    minWords: 60,
    maxWords: 120,
    suggestedTime: 45,
    grammarTasks: {
      type: "mixed_paragraph",
      sections: [
        {
          title: "Bài 1: Ghép vế câu điều kiện ở cột bên trái (1-5) với cột bên phải (A-E)",
          subtitle: "Hãy điền kí tự thích hợp (A, B, C, D, E) ứng với mỗi câu ghép.",
          questions: [
            { id: "match_1", label: "1. If poor families face severe financial difficulties, ...", placeholder: "Điền kí tự của đáp án đúng (A-E)...", type: "input" },
            { id: "match_2", label: "2. If the government provides free or low-cost education, ...", placeholder: "Điền kí tự của đáp án đúng (A-E)...", type: "input" },
            { id: "match_3", label: "3. If we don't introduce fair economic policies soon, ...", placeholder: "Điền kí tự của đáp án đúng (A-E)...", type: "input" },
            { id: "match_4", label: "4. If local authorities invest heavily in infrastructure, ...", placeholder: "Điền kí tự của đáp án đúng (A-E)...", type: "input" },
            { id: "match_5", label: "5. If we successfully raise public awareness about equality, ...", placeholder: "Điền kí tự của đáp án đúng (A-E)...", type: "input" }
          ]
        },
        {
          title: "Bài 2: Sắp xếp các từ/cụm từ bị xáo trộn thành một câu điều kiện hoàn chỉnh",
          questions: [
            { id: "b2_q1", label: "1. Thiếu kỹ năng thực tế → Thất nghiệp tăng (Sự thật luôn đúng): / practical skills / if / have / rising unemployment rates / individuals / a lack of / happen / . /", placeholder: "Nhập câu điều kiện đầy đủ...", type: "input" },
            { id: "b2_q2", label: "2. Nâng cao nhận thức cộng đồng → Định kiến xã hội sẽ giảm (Kết quả tương lai): / social discrimination / we / if / will decrease / raise / public awareness / , / . /", placeholder: "Nhập câu điều kiện đầy đủ...", type: "input" },
            { id: "b2_q3", label: "3. Chi phí sinh hoạt cao → Chất lượng cuộc sống thấp (Sự thật luôn đúng): / face / if / a lower quality of life / cities / high living costs / citizens / , / always / . /", placeholder: "Nhập câu điều kiện đầy đủ...", type: "input" },
            { id: "b2_q4", label: "4. Không giới thiệu chính sách kinh tế công bằng → Khoảng cách giàu nghèo sẽ rộng ra (Kết quả tương lai): / between rich and poor / grow / fair economic policies / we / if / don't introduce / , / the gap / will / . /", placeholder: "Nhập câu điều kiện đầy đủ...", type: "input" },
            { id: "b2_q5", label: "5. Cung cấp nhà ở giá rẻ → Điều kiện sống ở đô thị sẽ tốt lên (Kết quả tương lai): / local authorities / the situation / affordable housing / if / develop / , / will improve / significantly / . /", placeholder: "Nhập câu điều kiện đầy đủ...", type: "input" }
          ]
        },
        {
          title: "Bài 3: Hãy hoàn thành bài viết độc lập dưới đây",
          subtitle: "Topic: Write a short paragraph (60 - 80 words) to discuss a serious social issue in modern society and suggest solutions for it.",
          questions: [
            { id: "b3_paragraph", label: "✍️ Viết đoạn văn của bạn tại đây (Yêu cầu độ dài 60-80 từ, chứa ít nhất 2 câu điều kiện):", placeholder: "Bắt đầu viết đoạn văn của bạn...", type: "textarea" }
          ]
        }
      ]
    }
  },
  {
    id: "phase1-speaking-assignment1",
    title: "Phase 1 - Speaking - Assignment 1",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned to answer the following questions:**
(You only need to answer 1 question)

1. What do you usually do in your free time?
2. How do you feel about your current daily routine?
3. Why is it important to learn new skills?
4. Who do you usually share your hobbies with?
5. How do you feel when you have a busy schedule?
6. Why did you choose to study your major?

---

**Yêu cầu phòng thi:**
- Hãy ghi âm trực tiếp câu trả lời của em (chọn 1 câu trong 6 câu trên).
- Sử dụng độ dài hợp lý và từ vựng tự nhiên.
- Thời gian làm bài đặt sẵn là 15 phút.`,
    minWords: 30,
    maxWords: 150,
    suggestedTime: 15
  },
  {
    id: "phase1-speaking-assignment2",
    title: "Phase 1 - Speaking - Assignment 2",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned to answer the following questions.**

Độ dài tối thiểu 3 câu (Cấu trúc: Answer -> Reason -> Wh (When/ Where/ How often) -> Feeling)

1. What is the first thing you do every morning?
2. Why do you enjoy your current hobby?
3. How do you feel when you travel to a new city?
4. How often do you study English in a week?
5. Where do you usually go for entertainment?
6. Why is it important to exercise regularly?

---

**Yêu cầu phòng thi:**
- Hãy ghi âm trực tiếp trả lời các câu hỏi nói trên.
- Đảm bảo độ dài tối thiểu 3 câu cho mỗi câu trả lời.
- Thời gian làm bài 20 phút.`,
    minWords: 60,
    maxWords: 200,
    suggestedTime: 20
  },
  {
    id: "phase1-speaking-assignment3",
    title: "Phase 1 - Speaking - Assignment 3",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned about IELTS Speaking Part 1 to answer the following questions.**

Độ dài tối thiểu 3 câu (Answer -> Phát triển như nào thì tuỳ)

1. How often do you travel to new places?
2. Why did you choose your current field of study?
3. How do you feel when you watch a horror movie?
4. Where do you usually go to improve your health?
5. When was the last time you went to a cinema?
6. Why do many students feel stressed about exams?

---

**Yêu cầu phòng thi:**
- Ghi âm nói trực tiếp từ micro.
- Trả lời đầy đủ và mở rộng câu trả lời theo cấu trúc đã học.
- Thời gian làm bài 20 phút.`,
    minWords: 60,
    maxWords: 240,
    suggestedTime: 20
  }
];

// --- PHASE 2 DEFAULT SEEDS (EPORP2, EPORP3) ---
export const PHASE_2_ASSIGNMENTS: Omit<Assignment, "classCode">[] = [
  {
    id: "phase2-writing-task2-assignment1",
    title: "Phase 2 - Writing Task 2 - Assignment 1",
    category: "IELTS Writing Task 2",
    prompt: `**Đề bài:**
Some people think that it is a waste of time for high school students to study literature, such as novels and poems.

To what extent do you agree or disagree?

---

**Yêu cầu:**
- Độ dài tối thiểu: 250 từ.
- Nên hoàn thành trong vòng 50 phút.
- Đảm bảo câu văn mạch lạc, lập luận rõ ràng và có ví dụ minh họa cụ thể.`,
    minWords: 250,
    maxWords: 400,
    suggestedTime: 50
  },
  {
    id: "phase2-writing-task2-assignment2",
    title: "Phase 2 - Writing Task 2 - Assignment 2",
    category: "IELTS Writing Task 2",
    prompt: `**Đề bài:**
Many people are now spending more and more time travelling to work or school, some people believe that this has negative development while others think there are some benefits.

Discuss both views and give your own opinion.

---

**Yêu cầu:**
- Độ dài tối thiểu: 250 từ.
- Nên hoàn thành trong vòng 50 phút.
- Đảm bảo bố cục rõ ràng, lập luận mạch lạc.`,
    minWords: 250,
    maxWords: 400,
    suggestedTime: 50
  },
  {
    id: "phase2-writing-task2-assignment3",
    title: "Phase 2 - Writing Task 2 - Assignment 3",
    category: "IELTS Writing Task 2",
    prompt: `**Đề bài:**
In some countries, an increasing number of people are suffering from health problems as a result of eating too much fast food.

Why do you think this is the case?
What can be done to solve this problem?

---

**Yêu cầu:**
- Độ dài tối thiểu: 250 từ.
- Nên hoàn thành trong vòng 50 phút.
- Trả lời đầy đủ cả 2 câu hỏi trong đề bài.`,
    minWords: 250,
    maxWords: 400,
    suggestedTime: 50
  },
  {
    id: "phase2-writing-task2-assignment4",
    title: "Phase 2 - Writing Task 2 - Assignment 4",
    category: "IELTS Writing Task 2",
    prompt: `**Đề bài:**
New technologies have changed the way children spend their free time.

Do advantages of this outweigh disadvantages?

---

**Yêu cầu:**
- Độ dài tối thiểu: 250 từ.
- Nên hoàn thành trong vòng 50 phút.
- So sánh rõ nét ưu điểm và nhược điểm.`,
    minWords: 250,
    maxWords: 400,
    suggestedTime: 50
  },
  {
    id: "phase2-writing-task1-assignment5",
    title: "Phase 2 - Writing Task 1 - Assignment 5",
    category: "IELTS Writing Task 1",
    prompt: `**Đề bài:**
The line graph shows the level of satisfaction with the health care system in four countries from 1991 to 2007.

Summarize the information by selecting and reporting the main features, and make comparisons where relevant.

---

**Yêu cầu:**
- Độ dài tối thiểu: 150 từ.
- Nên hoàn thành trong vòng 30 phút.`,
    minWords: 150,
    maxWords: 250,
    suggestedTime: 30,
    image: ieltsP2T1A5
  },
  {
    id: "phase2-writing-task1-assignment6",
    title: "Phase 2 - Writing Task 1 - Assignment 6",
    category: "IELTS Writing Task 1",
    prompt: `**Đề bài:**
The table below shows the proportion of the workforce who are women and the proportion of managers who are women in five different countries.

Summarize the information by selecting and reporting the main features, and make comparisons where relevant.

---

**Yêu cầu:**
- Độ dài tối thiểu: 150 từ.
- Nên hoàn thành trong vòng 30 phút.`,
    minWords: 150,
    maxWords: 250,
    suggestedTime: 30,
    image: ieltsP2T1A6
  },
  {
    id: "phase2-writing-task1-assignment7",
    title: "Phase 2 - Writing Task 1 - Assignment 7",
    category: "IELTS Writing Task 1",
    prompt: `**Đề bài:**
The maps below compare 2 floor plans of one trade conference held in 2009 and 2010.

Summarize the information by selecting and reporting the main features, and make comparisons where relevant.

---

**Yêu cầu:**
- Độ dài tối thiểu: 150 từ.
- Nên hoàn thành trong vòng 30 phút.`,
    minWords: 150,
    maxWords: 250,
    suggestedTime: 30,
    image: ieltsP2T1A7
  },
  {
    id: "phase2-speaking-part1-assignment1",
    title: "Phase 2 - Speaking Part 1 - Assignment 1",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned about IELTS Speaking Part 1 to answer the following questions.**

1. Do you look out the window at the scenery when travelling by bus or car?
2. Have you ever received a great gift?
3. Do you often go to public places with your friends?
4. Do you keep plants at home?
5. Do you prefer living in a house or an apartment?

---

**Yêu cầu phòng thi:**
- Trả lời đầy đủ, mạch lạc cả 5 câu hỏi trên.
- Sử dụng vốn từ vựng đa dạng, cấu trúc phong phú.
- Đảm bảo câu trả lời hoàn thành trong vòng 20 phút.`,
    minWords: 60,
    maxWords: 180,
    suggestedTime: 20
  },
  {
    id: "phase2-speaking-part3-assignment2",
    title: "Phase 2 - Speaking Part 3 - Assignment 2",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned about IELTS Speaking Part 3 to answer the following questions.**

1. Should people educate children to protect wild animals?
2. How do advertisements influence children?
3. Do you think choosing a college major is closely related to a person’s future career?

---

**Yêu cầu phòng thi:**
- Trả lời chi tiết và mở rộng ý cho các câu hỏi nghị luận xã hội trên.
- Cung cấp lý do, dẫn chứng thực tế cho lập luận của bạn.
- Thời gian làm bài 20 phút.`,
    minWords: 90,
    maxWords: 240,
    suggestedTime: 20
  },
  {
    id: "phase2-speaking-part2-assignment3",
    title: "Phase 2 - Speaking Part 2 - Assignment 3",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned about IELTS Speaking Part 2 to answer the following questions.**

**Describe a piece of technology (not a phone) that you would like to own**

You should say:
- What it is
- How much it costs
- How you knew it
And explain why you would like to own it.

---

**Yêu cầu phòng thi:**
- Ghi âm câu trả lời trực tiếp từ microphone.
- Thời gian làm bài đặt sẵn là 20 phút.`,
    minWords: 60,
    maxWords: 120,
    suggestedTime: 20
  }
];

// --- PHASE 3 DEFAULT SEEDS (BKNWS1) ---
export const PHASE_3_ASSIGNMENTS: Omit<Assignment, "classCode">[] = [
  {
    id: "phase3-writing-task2-assignment1",
    title: "Phase 3 - Writing Task 2 - Assignment 1",
    category: "IELTS Writing Task 2",
    prompt: `**Đề bài:**
Nowadays a large amount of advertising is aimed at children. Some people think this can have negative effects on children and should be banned.

To what extent do you agree or disagree?

---

**Yêu cầu:**
- Độ dài tối thiểu: 250 từ.
- Nên hoàn thành trong vòng 50 phút.
- Lập luận rõ ràng, mạch lạc, củng cố quan điểm bằng chứng cứ và ví dụ cụ thể.`,
    minWords: 250,
    maxWords: 400,
    suggestedTime: 50
  },
  {
    id: "phase3-writing-task2-assignment2",
    title: "Phase 3 - Writing Task 2 - Assignment 2",
    category: "IELTS Writing Task 2",
    prompt: `**Đề bài:**
Prison is an effective punishment for people who commit crimes.

To what extent do you agree or disagree?

---

**Yêu cầu:**
- Độ dài tối thiểu: 250 từ.
- Nên hoàn thành trong vòng 50 phút.
- Trình bày lập luận đa chiều về vai trò răn đe và giáo dục định hướng lại hành vi.`,
    minWords: 250,
    maxWords: 400,
    suggestedTime: 50
  },
  {
    id: "phase3-writing-task2-assignment3",
    title: "Phase 3 - Writing Task 2 - Assignment 3",
    category: "IELTS Writing Task 2",
    prompt: `**Đề bài:**
Some experts believe that when a country is already rich, any additional increase in economic wealth does not make its citizens any more satisfied.

To what extent do you agree or disagree?

---

**Yêu cầu:**
- Độ dài tối thiểu: 250 từ.
- Nên hoàn thành trong vòng 50 phút.
- Phân tích mối quan hệ giữa của cải vật chất và mức độ hạnh phúc/hài lòng sống.`,
    minWords: 250,
    maxWords: 400,
    suggestedTime: 50
  },
  {
    id: "phase3-writing-task1-assignment4",
    title: "Phase 3 - Writing Task 1 - Assignment 4",
    category: "IELTS Writing Task 1",
    prompt: `**Đề bài:**
The chart below shows the number of students from four different countries applying to European universities.

Summarize the information by selecting and reporting the main features, and make comparisons where relevant.

---

**Yêu cầu:**
- Độ dài tối thiểu: 150 từ.
- Nên hoàn thành trong vòng 30 phút.`,
    minWords: 150,
    maxWords: 250,
    suggestedTime: 30,
    image: ieltsP3T1A4
  },
  {
    id: "phase3-writing-task1-assignment5",
    title: "Phase 3 - Writing Task 1 - Assignment 5",
    category: "IELTS Writing Task 1",
    prompt: `**Đề bài:**
The graph and table below give information about the percentage of graduates in Australia who worked full-time after university from 2004 to 2012.

Summarize the information by selecting and reporting the main features, and make comparisons where relevant.

---

**Yêu cầu:**
- Độ dài tối thiểu: 150 từ.
- Nên hoàn thành trong vòng 30 phút.`,
    minWords: 150,
    maxWords: 250,
    suggestedTime: 30,
    image: ieltsP3T1A5
  },
  {
    id: "phase3-writing-task1-assignment6",
    title: "Phase 3 - Writing Task 1 - Assignment 6",
    category: "IELTS Writing Task 1",
    prompt: `**Đề bài:**
The diagram shows a process of making a storage area from a material called concrete canvas.

Summarize the information by selecting and reporting the main features, and make comparisons where relevant.

---

**Yêu cầu:**
- Độ dài tối thiểu: 150 từ.
- Nên hoàn thành trong vòng 30 phút.`,
    minWords: 150,
    maxWords: 250,
    suggestedTime: 30,
    image: ieltsP3T1A6
  },
  {
    id: "phase3-speaking-part1-assignment1",
    title: "Phase 3 - Speaking Part 1 - Assignment 1",
    category: "IELTS Speaking",
    prompt: `**Trả lời các câu hỏi phía dưới, áp dụng kiến thức đã học (vocabulary + idiomatic), với độ dài hợp lệ là tối thiểu 3 câu.**

1. What kind of advertisements do you dislike the most? Why?
2. Do you prefer to save money or spend it on experiences like traveling?
3. Is it easy for young people to start a business in your country?
4. Who are you closest to in your family?
5. What do you think is the most important thing for children to learn?
6. Do you prefer watching sports on TV or playing them yourself?

---

**Yêu cầu phòng thi:**
- Trả lời đầy đủ 6 câu hỏi trên.
- Mỗi câu trả lời tối thiểu 3 câu nói tiếng Anh.
- Sử dụng từ vựng nâng cao và các diễn đạt tự nhiên (idiomatic expressions).
- Thời gian làm bài là 20 phút.`,
    minWords: 90,
    maxWords: 240,
    suggestedTime: 20
  },
  {
    id: "phase3-speaking-part3-assignment2",
    title: "Phase 3 - Speaking Part 3 - Assignment 2",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned about IELTS Speaking Part 2 to answer the following questions.**

1. How can mass tourism be managed to protect local cultures?
2. Should art reflect society or focus on imagination?
3. How can cities encourage using public transport over cars?
4. Can individuals really solve environmental problems without government help?
5. Has food globalization harmed traditional local cuisines?
6. Should governments tax unhealthy food to improve public health?

---

**Yêu cầu phòng thi:**
- Lập luận đa chiều, cấu trúc chặt chẽ.
- Đưa ra phản biện và giải pháp thuyết phục cho các vấn đề thảo luận xã hội trên.
- Thời gian làm bài là 20 phút.`,
    minWords: 120,
    maxWords: 300,
    suggestedTime: 20
  },
  {
    id: "phase3-speaking-part2-assignment3",
    title: "Phase 3 - Speaking Part 2 - Assignment 3",
    category: "IELTS Speaking",
    prompt: `**Apply what you have learned about IELTS Speaking Part 2 to answer the following questions.**

**Describe a time when you gave advice to others**

You should say:
- When it was
- To whom you gave the advice
- What the advice was
And explain why you gave the advice.

---

**Yêu cầu phòng thi:**
- Ghi âm nói liên tục từ mic.
- Thời gian làm bài là 20 phút.`,
    minWords: 60,
    maxWords: 125,
    suggestedTime: 20
  }
];

// --- FALLBACK GENERIC INITIALIZER FUNCTION ---
export function getSeedsForClass(classCode: string): Assignment[] {
  const code = classCode.toUpperCase();
  if (code === "EPORP2" || code === "EPORP3") {
    return PHASE_2_ASSIGNMENTS.map((a) => ({ ...a, classCode: code }));
  }
  if (code === "BKNWS1") {
    return PHASE_3_ASSIGNMENTS.map((a) => ({ ...a, classCode: code }));
  }
  if (code === "NTQPB2") {
    return PHASE_1_ASSIGNMENTS.map((a) => ({ ...a, classCode: code }));
  }
  return [];
}

// We re-export a dummy DEFAULT_ASSIGNMENTS for backwards compatibility just in case
export const DEFAULT_ASSIGNMENTS: Assignment[] = PHASE_1_ASSIGNMENTS.map(a => ({ ...a, classCode: "NTQPB2" }));
