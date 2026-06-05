#!/bin/bash

project_dir="./"  
FEISHU_WEBHOOK="https://open.feishu.cn/open-apis/bot/v2/hook/0f9d1b03-75d5-48b7-a179-015c7d6beb37"
git_log=$(cd "$project_dir" && git log --pretty=format:"%s" | grep -v "Merge" | head -n 5 2>&1)
echo “${git_log}”
if [[ $git_log == *"fatal"* || -z "$git_log" ]]; then
    git_log="⚠️ Git提交记录获取失败：\n$git_log"
fi
formatted_msg=$(echo -e "${GITLAB_USER_NAME}在环境${env}发布了奇瑞【内控】前端\n\n发版内容：\n${git_log}\n..." | \
    sed 's/"/\\"/g' | \
    sed 's/\//\\\//g' | \
    sed ':a;N;$!ba;s/\n/\\n/g')

echo "=== 调试：最终发送的JSON内容 ==="
printf '{"msg_type":"text","content":{"text":"%s"}}\n' "$formatted_msg"

echo -e "\n=== 开始发送飞书通知 ==="
curl --connect-timeout 10 \
     --max-time 20 \
     --location "$FEISHU_WEBHOOK" \
     --header "Content-Type: application/json" \
     --data "$(printf '{"msg_type":"text","content":{"text":"%s"}}' "$formatted_msg")" 2>&1

# project_dir="./"  
# FEISHU_WEBHOOK="https://open.feishu.cn/open-apis/bot/v2/hook/0f9d1b03-75d5-48b7-a179-015c7d6beb37"

# # 1. 获取最新提交的信息（用于判断类型）
# latest_commit_msg=$(cd "$project_dir" && git log -1 --pretty=format:"%s" 2>/dev/null)

# # 2. 判断最新提交的类型
# if ! echo "$latest_commit_msg" | grep -q "Merge"; then
#     # 最新提交不是Merge（可能是feat/fix/refactor等），直接返回该记录
#     git_log="$latest_commit_msg"
# elif echo "$latest_commit_msg" | grep -q '^Merge branch '\''[^'\'']*'\'' into '\''develop'\''$'; then
#     # 最新提交是有效Merge（合并到develop），寻找上一条有效Merge
#     valid_merge_commits=$(cd "$project_dir" && \
#       git log --pretty=format:"%H" \
#       --grep='^Merge branch '\''[^'\'']*'\'' into '\''develop'\''$' \
#       -2 2>/dev/null)
#     latest_valid_merge=$(echo "$valid_merge_commits" | head -n 1)
#     prev_valid_merge=$(echo "$valid_merge_commits" | tail -n 1)

#     if [ -n "$prev_valid_merge" ]; then
#         # 有两条有效Merge，取中间的所有非Merge提交（包括feat/fix/refactor等）
#         git_log=$(cd "$project_dir" && \
#           git log "$prev_valid_merge".."$latest_valid_merge" --pretty=format:"%s" 2>&1 \
#           | grep -v "Merge")  # 只排除Merge，保留所有其他类型
#     else
#         # 只有1条有效Merge，取该Merge之前的所有非Merge提交
#         git_log=$(cd "$project_dir" && \
#           git log "$latest_valid_merge" --pretty=format:"%s" 2>&1 \
#           | grep -v "Merge")
#     fi
# else
#     # 最新提交是无效Merge（如合并到子分支），取最近1条非Merge提交
#     git_log=$(cd "$project_dir" && \
#       git log --pretty=format:"%s" 2>&1 \
#       | grep -v "Merge" | head -n 1)
# fi

# # 处理空记录
# if [[ -z "$git_log" ]]; then
#     git_log="⚠️ 未找到符合条件的提交记录（已排除Merge）"
# fi

# # 格式化消息
# formatted_msg=$(echo -e "${GITLAB_USER_NAME}在环境${env}发布了内控（奇瑞)前端\n\n发版内容：\n${git_log}\n..." | \
#     sed 's/"/\\"/g' | \
#     sed 's/\//\\\//g' | \
#     sed ':a;N;$!ba;s/\n/\\n/g')

# # 调试输出
# echo "=== 调试：最新提交信息 ==="
# echo "$latest_commit_msg"
# echo -e "\n=== 调试：有效Merge哈希 ==="
# echo "latest_valid_merge: $latest_valid_merge"
# echo "prev_valid_merge: $prev_valid_merge"
# echo -e "\n=== 调试：筛选出的提交记录 ==="
# echo "$git_log"
# echo -e "\n=== 调试：最终JSON内容 ==="
# printf '{"msg_type":"text","content":{"text":"%s"}}\n' "$formatted_msg"

# # 发送通知
# curl --connect-timeout 10 \
#      --max-time 20 \
#      --location "$FEISHU_WEBHOOK" \
#      --header "Content-Type: application/json" \
#      --data "$(printf '{"msg_type":"text","content":{"text":"%s"}}' "$formatted_msg")" 2>&1
